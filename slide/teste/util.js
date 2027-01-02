// Serve como o site: /kids é este repositório (seja qual for o nome da pasta dele) e /motor-pixel é o repositório do motor, ao lado deste ou dentro dele.
import http from 'node:http'; import { readFile, existsSync } from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const KIDS = new URL('../../', import.meta.url).pathname, AOLADO = path.join(KIDS, '..', 'motor-pixel'), MOTOR = existsSync(AOLADO) ? AOLADO : path.join(KIDS, 'motor-pixel');
const onde = (p) => p.startsWith('/kids/') ? path.join(KIDS, p.slice(6)) : p.startsWith('/motor-pixel/') ? path.join(MOTOR, p.slice(13)) : null;   // fora de /kids e /motor-pixel não existe nada: como no site, o jogo não pode pedir arquivo do laboratório
const T = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', wasm: 'application/wasm' };
export const servir = () => new Promise((ok) => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = onde(p); if (!f) { r.writeHead(404); r.end(); return; } readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }); s.listen(0, () => ok(s)); });
export const { chromium } = createRequire(import.meta.url)('playwright');
