# Ficha: a estante na TV LG de 2021

App: kids (Bolinho de Chuva) · Unidade: estante · Estado: **pronta e junta com a `main` de 31/Dez/2026; não testada na TV de verdade**
Arquivos: `index.html`, `sw.js`, `idioma.js`, `kids.js`, `radio.js`, `ferramentas/tv79.js` (novo) · Teste: `teste/shelf-old-tv.test.js`
Origem: teste do dono na TV da casa, 30/Dez/2026 · Irmãs: `salas-tv-antiga.md`, `tv-de-verdade.md`, `letra-cantadas.md`

## 1. Para que serve
Na TV LG do dono (webOS 6.5, navegador Chromium 79) a estante abriu com um quadradinho no lugar da setinha do idioma, os itens
colados uns nos outros e o botão "Letra" por cima do "Jogar" do Mão na Massa. Os três defeitos se repetem no Chromium 79 de
computador. A ficha `salas-tv-antiga.md` tinha deixado a estante de fora.

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | A estante carrega a peça `old-browser.js`, antes dos programas, e a guarda no aparelho. Em navegador novo ela sai na primeira linha |
| RN-2 | A setinha do botão de idioma é um desenho, não uma letra: não depende da fonte do aparelho |
| RN-3 | Só na TV de verdade (a mesma regra da `tv-de-verdade.md`), e com tela a partir de 70rem (1120 px), o botão "Letra" fica ao lado da rádio, na altura dela; em 1920x1080 ele não cobre jogo nenhum. Em TV de tela menor, no celular, no tablet e no computador fica onde estava |
| RN-4 | Só na TV de verdade, o jogo escolhido com as setas vai para o meio da tela: nunca fica por baixo da rádio nem do botão "Letra" |
| RN-6 | A janela "Novidades da semana" abre à vista na TV antiga (hoje abre embaixo da página, onde ninguém vê, e trava a rolagem). Com ela aberta, as setas não vão para os jogos de trás; OK fecha. O ✕ dela é um desenho |
| RN-5 | `ferramentas/tv79.js` abre a estante e os jogos num Chromium 79, a 1920x1080 e com poucas fontes, e lista erro de programa, quadradinho, botão coberto, itens colados e botão fora da tela. Fica fora da bateria do GitHub (o navegador tem 150 MB) |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | a página e o `sw.js` lidos: a peça vem antes de todos os programas e está na lista | sim |
| CA-2 | o botão de idioma: nenhuma letra além da sigla; a setinha é um desenho com tamanho | sim |
| CA-3 | TV: "Letra" não encosta na rádio e fica inteiro na tela (1920x1080, 1280x720, 960x540 e celular com nome de TV); em 1920x1080 também não encosta em cartão. Em 1280x720 cobre dois cartões ao abrir, como antes | sim |
| CA-4 | celular e computador: "Letra" no mesmo lugar de antes, em cima da rádio | sim |
| CA-5 | TV: descendo com a seta por todos os jogos, o "Jogar" escolhido está sempre à vista, sem nada por cima | sim |
| CA-6 | computador: a seta não muda a rolagem do jeito novo (só a TV) | sim |
| CA-9 | TV, com a janela de novidades aberta: as setas não saem dela; OK fecha sem abrir jogo; depois as setas andam pelos jogos | sim |
| CA-7 | modo antigo num navegador novo: botões e nomes dos cartões ficam no mesmo lugar, até 16 px | sim |
| CA-8 | Chromium 79 de verdade, quando está no computador: a estante sem erro, sem quadradinho, sem botão coberto na abertura e sem itens colados | sim (avisa quando o navegador não está) |

## 4. Fora desta versão
- As setas não chegam ao botão "Letra" (a tela da letra ainda não obedece ao controle: `letra-cantadas.md`); com o ponteiro do controle funciona.
- Os jogos que também não carregam a peça: lista e conserto em `frentes/passagens/2026-12-30-guia-tv-lg.md`.
- Não testado na TV de verdade.

**02/Jan/2027 (ficha `tv-tela-grande.md`):** na TV a estante passou a ir de lado a lado, então o botão "Músicas com letra" não tem mais um lugar fora da coluna dos jogos: fica na altura da rádio, contado pela borda direita, e o jogo escolhido vem sempre para o meio da tela, livre dele (CA-3 reescrito; CA-5 e CA-6 andam com a seta para a direita, em ordem de leitura).
