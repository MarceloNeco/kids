import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs'; import { createHash } from 'node:crypto';
const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const trecho = (s) => { const a = s.indexOf('// ---------- limites'), b = s.indexOf('// ---------- o jogo ----------'); assert.ok(a >= 0 && b > a); return s.slice(a, b); };
// O Inclina! mora no laboratório (FeatureTesting/camtv-inclina/jogo.js); aqui fica a impressão digital do trecho dele em 02/Jan/2027. Só os três caminhos mudam na casa nova.
const INCLINA = '9e6557fdfffc491b933b590fb48c5e691507bb22c0f98cf8b1b9e29e08283370', LA = [["'libs/mediapipe-1.5.0/'", "'../camtv-fase0/libs/mediapipe-1.5.0/'"], ["'../libs/mediapipe/pose_landmarker_lite.task'", "'../../kids/libs/mediapipe/pose_landmarker_lite.task'"], ["'libs/pose_landmarker_full.task'", "'../camtv-fase0/libs/modelos/pose_landmarker_full.task'"]];
test('CA-1: a leitura do corpo é igual à do Inclina!', () => { let t = trecho(ler('../leitura.js')); for (const [aqui, la] of LA) { assert.equal(t.split(aqui).length, 2, aqui); t = t.replace(aqui, la); } assert.equal(createHash('sha256').update(t).digest('hex'), INCLINA); });
test('CA-11: a página barra conexão para fora e nada grava a imagem', () => {
  assert.match(ler('../index.html'), /Content-Security-Policy" content="connect-src 'self' wss:\/\/qvdvkqydhnadhewcidia\.supabase\.co"/);   // a única exceção, só para jogar na TV (camada 6)
  for (const f of readdirSync(new URL('..', import.meta.url)).filter((n) => /\.(js|html)$/.test(n))) {
    const s = ler('../' + f); assert.doesNotMatch(s, /https?:\/\//, f); assert.doesNotMatch(s, /MediaRecorder|toDataURL|toBlob|sendBeacon/, f);
  }
});
