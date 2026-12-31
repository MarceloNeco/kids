# Ficha: andar pelos botões com as setas do controle

App: kids (Bolinho de Chuva) · Unidade: peça comum `tv-keys.js` (nova) · Estado: **proposta, espera o "pode" do dono** (31/Dez/2026). Nada construído.
Origem: teste do dono na TV da casa, 30/Dez/2026, e `frentes/passagens/2026-12-30-guia-tv-lg.md` · Irmãs: `jogos-tv-antiga.md`, `estante-tv-antiga.md`, `tv-de-verdade.md`

## 1. Para que serve
Em 14 jogos o menu não obedece às setas do controle: AQUA, H-rraaa, Mão na Massa, Jogoteca, Labirinto, os dois Amiguinhos, Nana Neném, FRUTA PODRE,
TIJOLAÇO, Campo Minado, Batalha Naval, Quem é? e GLUB GLUB; no Enigmatic falta a escolha do nível (medido num Chromium 79 de computador, 30/Dez/2026).
Uma peça só, usada por todos, em vez de uma por jogo.

**Conferir antes de construir:** a TV pode já mover a escolha sozinha com as setas. O laboratório não mostra isso. Se ela mover, só falta o RN-2.

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | Só na TV de verdade (a mesma regra da `tv-de-verdade.md`). No celular, no tablet e no computador, nada muda |
| RN-2 | Ao abrir uma tela ou janela, um botão já está escolhido (Jogar, quando houver) e o contorno se vê de longe |
| RN-3 | A seta leva ao botão visível mais perto naquela direção; sem botão para aquele lado, fica onde está. Botão desligado ou coberto não conta |
| RN-4 | OK aperta o botão escolhido. Voltar (461) faz o mesmo que o Voltar do celular (`navegacao.js`); a barra Início e Saída também é alcançada |
| RN-5 | Com uma janela aberta, a escolha não sai dela |
| RN-6 | Durante a partida a peça fica quieta: o jogo que já usa as setas (mirar, andar, girar) manda nelas |
| RN-7 | Se o botão escolhido some ou é redesenhado, a escolha vai para o mais perto, nunca se perde |

## 3. Critérios de aceite
| # | Dado / Quando / Então |
|---|---|
| CA-1 | Dado cada um dos 15 jogos na TV, quando ele abre, então há um botão escolhido e visível |
| CA-2 | Quando ando só com as setas, então chego a todos os botões do menu, inclusive Jogar e Saída |
| CA-3 | Quando aperto OK em Jogar, então a partida começa; quando aperto Voltar, então volto ao menu |
| CA-4 | Dada uma janela aberta, quando aperto qualquer seta, então a escolha fica dentro dela |
| CA-5 | Dada a partida de FRUTA PODRE, TIJOLAÇO, H-rraaa, Labirinto e GLUB GLUB, então as setas fazem o que faziam antes |
| CA-6 | Dado um celular ou um computador, então nenhuma tecla muda de efeito |

## 4. Desempenho desde o desenho
Só trabalha quando uma tecla é apertada: mede os botões à vista (até 150 na maior tela) uma vez por tecla, em menos de 50 ms no Chromium 79. Sem laço de fundo.

## 5. Fatias
1. A peça e quatro jogos: Labirinto, FRUTA PODRE, TIJOLAÇO e Enigmatic. O dono testa na TV. 2. Os outros sem 3D. 3. AQUA, H-rraaa, Mão na Massa e Nana Neném, com quem cuida deles.

## 6. Fora desta versão
Velha e Xadrez pelas setas (Jogoteca), teclado de nomes, desenhar com o controle na Rabiscolândia e o 3D na TV antiga.
