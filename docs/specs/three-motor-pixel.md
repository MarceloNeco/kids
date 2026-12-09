# Ficha: o 3D (Three.js) vem do motor-pixel

App: kids (Bolinho de Chuva) · Unidade: `three-motor-pixel` · Versão base: estante 118 (08/Dez/2026) · Estado: aprovada pelo dono (09/Dez/2026, "pode trocar … desde que mantenha uma organização e uma boa arquitetura de código, não … estrague os joguinhos")
Arquivos: `sw-comum.js` (gaveta do motor), `a-garra/` (`app.js`, `premios3d.js`, `cenario3d.js`, `sw.js`), `aqua/` (`cubo3d.js`, `sw.js`),
`cozinha/` (`cidade3d.js`, `cozinha3d.js`, `lavar3d.js`, `sw.js`), `.github/workflows/testes.yml`, `ferramentas/pecas-comuns.js` ·
Origem: revisão de organização de 08/Dez/2026 (itens 3 e 9) e pedido do PIXEL na Ponte · Pendência: #78 (item 3, parte do three.js) e #83

## 1. Para que serve
Três jogos têm 3D: H-rraaa, Aqua e Mão na Massa. Cada um trazia a sua cópia do Three.js (três cópias, duas versões:
r187 no H-rraaa e r170 nos outros dois, cerca de 3,5 MB no total). A regra da casa é que o que é gráfico mora no
motor-pixel e fica uma vez só no aparelho. Agora os três jogos usam o Three.js r187 do motor
(`/motor-pixel/1.0/libs/`), guardado numa gaveta só (`motor-pixel-<versão>`), que serve todos: 0,77 MB no aparelho, uma vez.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Nenhum jogo guarda cópia própria do Three.js; todos importam de `/motor-pixel/1.0/libs/three.module.js` | 🟢 | AGENTS.md, regra "Graphics belong to motor-pixel"; dono, 09/Dez/2026 |
| RN-2 | O Three.js do motor fica uma vez só no aparelho, na gaveta `motor-pixel-<versão do manifesto do motor>`, a mesma que o próprio motor usa | 🟢 | regra "recursos compartilhados" (dono, 16/Nov/2026) |
| RN-3 | A versão nova de um jogo 3D só é marcada "completa" quando os arquivos do jogo **e** os do motor chegaram; faltou um, fica a versão anterior | 🟢 | regra "jogo íntegro no aparelho" (dono, 15/Nov/2026) |
| RN-4 | Sem internet, o jogo 3D abre com o Three.js da gaveta do motor | 🟢 | mesma regra |
| RN-5 | O jogo continua igual para quem joga (mesma cena, mesmos controles) | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | H-rraaa, Aqua e Mão na Massa | o código é lido | não existe pasta `libs/` com Three.js no jogo e todo arquivo 3D importa de `/motor-pixel/1.0/libs/three.module.js` | `a-garra/teste/arquivos.test.js`, `cozinha/teste/cidade3d.test.js`; Aqua: conferido no navegador (o teste do cubo abre o 3D de verdade) |
| CA-2 | o `sw.js` de cada jogo 3D | é lido | pede `motor: MOTOR_PIXEL_3D` ao `BolinhoSW` | `a-garra/teste/arquivos.test.js`, `cozinha/teste/cidade3d.test.js` |
| CA-3 | os três jogos | abrem no navegador | a cena 3D aparece, sem erro no console | testes de navegador de cada jogo (`a-garra/teste/`, `aqua/teste/`, `cozinha/teste/`), com o motor servido em `/motor-pixel/` |
| CA-4 | a tela antes e depois da troca | é comparada | Mão na Massa e Aqua iguais (0,1% de pixels diferentes); H-rraaa só muda o sorteio das pelúcias e a música | **sem teste** automático (conferido com prints em 09/Dez/2026) |
| CA-5 | o aparelho sem internet | abre um jogo 3D já instalado | o Three.js vem da gaveta do motor | **sem teste** automático (o vigia `teste/sw-jogos.test.js` confere o service worker comum; o caminho sem internet foi conferido no navegador) |

## 4. Telas e fluxo
Nenhuma tela muda. Só muda de onde o Three.js é carregado.

## 5. Dados
Nenhum dado novo. A gaveta `motor-pixel-<versão>` fica no Cache Storage do endereço solverone.com.br, como já fazia o motor.

## 6. Segurança e LGPD
Sem CDN: o Three.js vem do próprio endereço (repositório `motor-pixel`, MIT). Nenhuma chave.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (11) versão em cada jogo; (12) documentos e `arquitetura.json`.
Idiomas: a nota de versão de cada jogo nasce em PT, EN e ES. Os outros pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- Aqua e Mão na Massa subiram do r170 para o r187 (o do motor). Os prints não mostraram diferença; se aparecer algo no
  tablet Fire, a troca é desfeita revertendo o PR.
- O robô de testes do GitHub baixa o repositório `motor-pixel` ao lado dos jogos para servir `/motor-pixel/`.
- O motorzinho 3D do Vruuum! fica como está (dono: o novo será o "Vruuum 2000").

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 119; H-rraaa 0.5.6, Aqua 0.4.2, Mão na Massa 0.12.7 | Ficha criada; três cópias do Three.js trocadas pela do motor-pixel, com gaveta única no aparelho | Dono (09/Dez/2026) |
