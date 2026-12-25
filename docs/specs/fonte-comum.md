# Ficha: uma cópia só da fonte Fredoka (`fontes/` na raiz)

App: kids (Bolinho de Chuva) · Unidade: `fonte-comum` · Versão base: estante 124 (09/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026, revisão de organização; 09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `fontes/fredoka.woff2` e `fontes/OFL.txt` (raiz); `estilo.css`, `sw.js`, `CREDITOS.md` e testes dos 20 jogos que usam a fonte ·
Origem: revisão de organização de 08/Dez/2026 (lacuna da ficha `libs-comum.md`) · Pendência: #78 e #88

## 1. Para que serve
A letra dos jogos (Fredoka) tinha 8 cópias iguais, uma em cada pasta de jogo, e 12 jogos usavam a cópia que morava dentro
da Rabiscolândia. Agora há uma cópia só, na pasta `fontes/` da raiz, ao lado das outras peças comuns. No aparelho, ela
fica guardada uma vez para todos os jogos (regra "recursos compartilhados", dono 16/Nov/2026).

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | A fonte usada por mais de um jogo fica em `fontes/` na raiz, com a licença ao lado | 🟢 | revisão de 08/Dez/2026; regra de recursos compartilhados |
| RN-2 | Nenhum jogo busca a fonte dentro da pasta de outro jogo | 🟢 | mesma revisão (item 3) |
| RN-3 | Os jogos continuam iguais para quem joga, com e sem internet | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a raiz e as pastas dos jogos | são lidas | `fontes/fredoka.woff2` e `fontes/OFL.txt` existem; nenhum jogo tem cópia própria | `teste/fonte-comum.test.js` |
| CA-2 | cada jogo que usa a Fredoka | é lido | o `estilo.css` aponta para `../fontes/fredoka.woff2` e o `sw.js` guarda esse arquivo | `teste/fonte-comum.test.js` |
| CA-3 | todo o código | é lido | ninguém aponta para a fonte em outro lugar | `teste/fonte-comum.test.js` |
| CA-4 | cada jogo | abre | a letra aparece igual, sem erro | testes de página de cada jogo e `teste/sw-jogos.test.js` |

## 4. Telas e fluxo
Nenhuma tela muda.

## 5. Dados
Nenhum dado novo. Como o arquivo mudou de endereço, cada jogo baixa a fonte de novo uma vez (30 KB).

## 6. Segurança e LGPD
Sem CDN: a fonte vem do próprio endereço. Licença SIL Open Font License 1.1, em `fontes/OFL.txt`.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (11) versão em cada jogo; (12) documentos e `arquitetura.json`.
Idiomas: a nota de versão de cada jogo nasce em PT, EN e ES. Os outros pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- A Nova Era (congelada) só ganhou o caminho novo e a versão, para a letra continuar aparecendo.
- O `baguncolandia/_c2.html` (página antiga de teste de desenho) também passou a usar a cópia da raiz.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 125; 20 jogos com versão nova (H-rraaa 0.5.7, Aqua 0.4.3, Bagunçolândia 0.8.51, Batalha Naval 0.4.5, Campo Minado 0.2.7, Mão na Massa 0.12.8, Enigmas 0.3.6, Fruta Podre 0.1.1, Glub-Glub 0.1.7, Jogoteca 0.4.4, Labirinto 0.4.1, Meu Pequeno Amiguinho 0.3.2, Peluqueria 0.6.20, Purpurina 0.25.3, Purpurina 80's 1.1.4, Nova Era 0.9.20, Quem é? 0.6.8, Rabiscolândia 0.1.23, Tijolaço 0.1.2, Vruuum! 1.41.4) | Ficha criada; fonte numa pasta só | Dono (08 e 09/Dez/2026) |
| 25/Dez/2026 | estante 185 | A tela da letra do Bolinho FM (`letra.js`) também usa a cópia única, em `/kids/fontes/`; o CA-3 aceita só esses dois lugares da estante (`letra.js` e `sw.js`) | Dono (letra das cantadas, #132) |
