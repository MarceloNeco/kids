# Ficha: pasta comum `libs/` e o "Jogar pertinho" na raiz

App: kids (Bolinho de Chuva) · Unidade: `libs-comum` · Versão base: estante 120 (09/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026, ordem da revisão de organização; 09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `libs/` (raiz), `pertinho.js`, `qr.js` (raiz), os jogos que usam essas peças (`baguncolandia/`, `batalha-naval/`,
`quem-e/`, `peluqueria/`, `vruuum/`, `rabiscolandia/`, `purpurina/`, `purpurina-80s/`, `purpurina-nova/`, `danca-na-sala.html`) ·
Origem: revisão de organização de 08/Dez/2026 (item 3) · Pendência: #78 (item 3) e #85

## 1. Para que serve
Vários jogos usavam bibliotecas que moravam dentro da pasta de outro jogo: as salas (supabase-js) e o corpo/mão
(MediaPipe) dentro da Bagunçolândia; o QR (qrcode-generator, jsQR) e o "Jogar pertinho" (`pertinho.js`, `qr.js`) dentro da
Batalha Naval. Apagar ou mudar um desses jogos quebraria os outros. Agora elas moram numa pasta comum `libs/` na raiz, e
as duas peças do "Jogar pertinho" na raiz, ao lado das outras peças comuns.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Biblioteca usada por mais de um jogo fica em `libs/` na raiz, com a licença ao lado; nenhum jogo busca arquivo dentro da pasta de outro jogo para isso | 🟢 | revisão de 08/Dez/2026, item 3 |
| RN-2 | `pertinho.js` e `qr.js` são peças comuns da raiz (Batalha Naval e Quem é?) | 🟢 | mesma revisão |
| RN-3 | Biblioteca usada por um jogo só fica no jogo (ex.: matter.js na Fruta Podre); o three.js vem do motor-pixel | 🟢 | AGENTS.md, regra do motor-pixel |
| RN-4 | Os jogos continuam iguais para quem joga, com e sem internet | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a pasta `libs/` da raiz | é lida | tem supabase-js, MediaPipe (com o modelo da mão e do corpo), qrcode-generator e jsQR, cada um com a licença | `teste/libs-comum.test.js` |
| CA-2 | o código dos jogos e da raiz | é lido | ninguém aponta para `baguncolandia/libs/`, `batalha-naval/libs/`, `batalha-naval/pertinho.js` ou `batalha-naval/qr.js`, e essas cópias não existem mais | `teste/libs-comum.test.js` |
| CA-3 | o `sw.js` de cada jogo | é lido | todo arquivo `../` que ele guarda existe | `teste/sw-jogos.test.js` (já conferia) e `teste/libs-comum.test.js` |
| CA-4 | Batalha Naval e Quem é? | jogam "pertinho" em duas abas sem internet | ligam pelo QR e jogam a partida inteira | `batalha-naval/teste/pertinho.test.js`, `quem-e/teste/pertinho.test.js` |
| CA-5 | os jogos com sala, câmera ou mão | abrem no navegador | carregam as bibliotecas da pasta nova, sem erro no console | testes de navegador de cada jogo (`baguncolandia/`, `peluqueria/`, `vruuum/`, `rabiscolandia/`, `purpurina*/`, `batalha-naval/`, `quem-e/`, `teste/danca-chave.test.js`) |

## 4. Telas e fluxo
Nenhuma tela muda.

## 5. Dados
Nenhum dado novo. Como os arquivos mudaram de endereço, cada jogo baixa de novo essas bibliotecas uma vez (a Bagunçolândia
baixa o MediaPipe, ~28 MB, só no Wi-Fi, como antes).

## 6. Segurança e LGPD
Sem CDN: tudo vem do próprio endereço. Nenhuma chave. A chave pública das salas continua onde estava.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (11) versão em cada jogo; (12) documentos e `arquitetura.json`.
Idiomas: a nota de versão de cada jogo nasce em PT, EN e ES. Os outros pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- A Purpurina Nova Era está congelada: só ganhou o caminho novo e a versão, para as salas continuarem funcionando.
- Ficam para depois: a fonte Fredoka (8 cópias iguais nos jogos) e a peça de rede das salas (`sala-rede.js`, item 6).

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 121; Bagunçolândia 0.8.49, Batalha Naval 0.4.3, Peluqueria 0.6.18, Quem é? 0.6.6, Vruuum! 1.41.2, Rabiscolândia 0.1.21, Purpurina 0.25.2, Purpurina 80's 1.1.2, Nova Era 0.9.19, Dança na Sala 1.3.10 | Ficha criada; bibliotecas para `libs/` e "Jogar pertinho" para a raiz | Dono (08 e 09/Dez/2026) |
