// Vruuum! 2.0, rules of phase 2 (no browser). Spec: docs/specs/vruuum-jogabilidade.md. From the root: node --test vruuum-3d/teste/plus-rules.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../vruuum/pista.js'), M = require('../../vruuum/motor.js');
const SEG = P.SEG, DT = 1 / 60, LEVELS = ['crianca', 'normal', 'turbo'];
const race = (plus, o = {}) => { const e = M.novaCorrida(o.level || 'normal', o.seed || 7, o.two ? 2 : 1, o.rivals || [], null, plus ? { plus: true } : undefined); e.jogadores.forEach(j => { j.mod = { vel: 1, curva: 1 }; }); return e; };
// runs the race with the button pressed at the given times (seconds from the green light); returns the events
function run(e, presses, until) { const seen = []; let t = -e.contagem, i = 0; while (t < until) { const hit = i < presses.length && t >= presses[i] - 1e-9; if (hit) i++; M.atualizar(e, [{ dir: 0, pular: hit }], DT); seen.push(...e.eventos.map(x => x.tipo)); t += DT; } return seen; }
const turbo = l => l.filter(x => x === 'largadaTurbo').length;

test('CA-5 the turbo start', () => {
  for (const at of [-0.15, 0.02, 0.3]) { const e = race(true), l = run(e, [at], 0.6); assert.equal(turbo(l), 1, 'at ' + at); assert.ok(e.jogadores[0].turbo > 0.8); assert.ok(!l.includes('pulo'), 'the start does not jump'); }
  for (const at of [-2, -0.5, 0.6]) assert.equal(turbo(run(race(true), [at], 1)), 0, 'at ' + at);
  const mash = Array.from({ length: 30 }, (_, k) => -2.5 + k * 0.12); assert.equal(turbo(run(race(true), mash, 1)), 0, 'pressing without stopping');
  assert.equal(turbo(run(race(false), [0.02], 1)), 0, 'Vruuum! 1'); const a = race(true), b = race(true); run(a, [-2], 0.5); run(b, [], 0.5); assert.equal(a.jogadores[0].vel, b.jogadores[0].vel, 'a wrong time takes nothing away');
});
test('CA-6 the push of who follows', () => {
  const chase = (plus, gap, side, secs) => { const e = race(plus, { rivals: [{ id: 'a', veic: 'gt', mod: {} }] }), n = []; e.fase = 'corrida'; e.contagem = 0; e.carros = []; e.pista.segs.forEach(s => { s.coisas = []; }); const j = e.jogadores[0], r = e.rivais[0]; r.remoto = true; j.z = 30 * SEG; j.vel = 6000;
    for (let t = 0; t < secs; t += DT) { r.z = j.z + gap * SEG; r.x = j.x + side; M.atualizar(e, [{ dir: 0 }], DT); e.eventos.forEach(x => x.tipo === 'vacuo' && n.push(t)); } return n; };
  const l = chase(true, 6, 0, 7); assert.ok(l.length >= 2 && l[0] > 0.8 && l[0] < 1.3, l.join()); l.slice(1).forEach((t, k) => assert.ok(t - l[k] > 2.9, l.join()));
  assert.equal(chase(true, 6, 0.6, 3).length, 0, 'beside'); assert.equal(chase(true, 20, 0, 3).length, 0, 'far'); assert.equal(chase(false, 6, 0, 3).length, 0, 'Vruuum! 1');
});
test('CA-7 the shortcuts: same track as ever, golden strips in free places', () => {
  const bare = p => JSON.stringify(p, (k, v) => k === 'atalho' || k === 'atalhos' || k === 'enfeites' ? undefined : v);
  for (const level of LEVELS) for (let seed = 1; seed <= 40; seed++) {
    const one = P.montar(level, seed), two = P.montar(level, seed), at = level + ' ' + seed; P.atalhos(two);
    assert.ok(!one.atalhos); const n = two.atalhos.length; assert.ok(n >= 2 && n <= 6, at + ': ' + n);
    two.segs.forEach((s, i) => { if (!s.atalho) return; assert.ok(!s.tunel && !s.agua && !s.loop && !s.parede && i > 200 && i < two.chegada - 60, at + ' stretch ' + i); assert.ok(!s.enfeites.some(f => f.x * s.atalho > 0 && Math.abs(f.x) < 1.9), at + ' something stands on it'); });
    two.segs.forEach(s => { s.coisas = s.coisas.filter(c => !c.atalho); }); assert.equal(bare(two), bare(one), at);
  }
});
test('CA-7 on the strip the car runs faster and nobody is thrown out; a cone still slows', () => {
  for (const level of LEVELS) {
    const e = race(true, { level }), j = e.jogadores[0], a = e.pista.atalhos[0], max = e.pista.cfg.velMax; e.fase = 'corrida'; e.contagem = 0; e.carros = []; e.pista.segs.forEach(s => { s.coisas = []; });
    j.z = (a.ini + 2) * SEG; j.x = a.lado * 1.2; j.vel = max; let top = 0, low = Infinity;
    while (j.z < (a.fim - 14) * SEG) { M.atualizar(e, [{ dir: a.lado * 0.25 }], DT); top = Math.max(top, j.vel); low = Math.min(low, j.vel); assert.ok(j.x * a.lado > 0.95 && j.x * a.lado < 1.5, level + ' x ' + j.x); }
    assert.ok(low >= max * 0.98 && top > max * 1.12, level + ' ' + low + ' ' + top);
  }
  const e = race(true), a = e.pista.atalhos[0], cones = e.pista.segs.slice(a.ini, a.fim).flatMap(s => s.coisas).filter(c => c.tipo === 'cone' && c.atalho); assert.ok(cones.length >= 1); assert.ok(cones.every(c => Math.abs(c.x) > 1.05 && c.x * a.lado > 0));
});
