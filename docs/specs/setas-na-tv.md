# Ficha: andar pelos botões com as setas do controle

App: kids (Bolinho de Chuva) · Unidade: peça comum `tv-keys.js` (nova) · Estado: **fatia 1 aprovada e construída só no Labirinto** (dono, 01/Jan/2027: "Faz o que tem que ser feito aí, de labirinto"); os outros jogos esperam o teste dele na TV.
Origem: teste do dono na TV da casa, 30/Dez/2026, e `frentes/passagens/2026-12-30-guia-tv-lg.md` · Irmãs: `jogos-tv-antiga.md`, `estante-tv-antiga.md`, `tv-de-verdade.md`

## 1. Para que serve
Em 14 jogos o menu não obedece às setas do controle: AQUA, H-rraaa, Mão na Massa, Jogoteca, Labirinto, os dois Amiguinhos, Nana Neném, FRUTA PODRE,
TIJOLAÇO, Campo Minado, Batalha Naval, Quem é? e GLUB GLUB; no Enigmatic falta a escolha do nível (medido num Chromium 79 de computador, 30/Dez/2026).
Uma peça só, usada por todos, em vez de uma por jogo.

**Conferido na TV de verdade (dono, 01/Jan/2027):** "O Labirinto aparece inteiro, mas as setas não mexem no menu". A TV não move a escolha sozinha: a peça faz tudo (RN-1 a RN-7).

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | Só na TV de verdade (a mesma regra da `tv-de-verdade.md`). No celular, no tablet e no computador, nada muda |
| RN-2 | Ao abrir uma tela ou janela, um botão já está escolhido (Jogar, quando houver) e o contorno se vê de longe |
| RN-3 | A seta leva ao botão visível mais perto naquela direção; sem botão para aquele lado, fica onde está. Botão desligado ou coberto não conta |
| RN-4 | OK aperta o botão escolhido. A barra Início e Saída também é alcançada. O Voltar (461) continua com cada jogo, como hoje: a peça não toca nele (no Labirinto ele já volta da partida, da janela do fim e da etapa 2 do menu) |
| RN-5 | Com uma janela aberta, a escolha não sai dela |
| RN-6 | Durante a partida a peça fica quieta: o jogo que já usa as setas (mirar, andar, girar) manda nelas |
| RN-7 | Se o botão escolhido some ou é redesenhado, a escolha vai para o mais perto, nunca se perde |
| RN-8 | A TV pode mandar a mesma tecla em mais de um aviso (desce, aperta, sobe): um aperto anda uma casa só |
| RN-9 | Cada jogo diz à peça quando está em partida (`BolinhoTvKeys.start({ playing, first })`) e qual é o botão de entrada; a peça não conhece jogo nenhum pelo nome |

## 3. Critérios de aceite
Testes em `teste/tv-keys.test.js`, no Labirinto (o único jogo que carrega a peça nesta fatia). "Na TV" = navegador com nome de TV, sem toque, 1920 × 1080.

| # | Dado / Quando / Então | Não pode | Teste |
|---|---|---|---|
| CA-1 | Dado o Labirinto na TV, quando ele abre, então o ▶ Jogar está escolhido, com um contorno de 4 pontos ou mais | nenhum botão escolhido; dois escolhidos | sim |
| CA-2 | Quando ando só com as setas, então chego a todos os botões à vista do menu, inclusive Jogar, Sons, Ajuda, Início e Saída | botão que nenhuma seta alcança; escolha em botão escondido | sim |
| CA-3 | Quando aperto OK em Jogar, então a partida começa; quando aperto Voltar, então volto ao menu e o Jogar está escolhido de novo | OK apertar duas vezes; menu sem escolha na volta | sim |
| CA-4 | Dada a janela do fim da partida, então a escolha está dentro dela e nenhuma seta a tira de lá; OK em "Outro labirinto" começa outro | escolha num botão atrás da janela | sim |
| CA-5 | Dada a partida, então as setas levam o cachorrinho como antes e nenhum botão fica escolhido | seta que muda um botão durante a partida | sim |
| CA-6 | Dado um celular ou um computador, então a peça não liga: nenhum contorno, nenhuma tecla muda de efeito | contorno ou escolha fora da TV | sim |
| CA-7 | Seta para um lado sem botão: a escolha fica onde está. Botão desligado, escondido ou coberto não é escolhido | escolha que some ou pula para longe | sim |
| CA-8 | Quando o botão escolhido some, então a escolha vai para o botão à vista mais perto (RN-7) | tela sem escolha | sim |
| CA-9 | Quando a TV manda desce, aperta e sobe da mesma tecla, então a escolha anda uma casa só e o OK aperta uma vez só (RN-8) | andar duas casas num aperto | sim |
| CA-10 | Com 150 botões à vista, uma tecla é atendida em menos de 50 ms; a peça não usa sintaxe que a TV de 2021 não entende; o Labirinto guarda a peça no aparelho | laço de fundo | sim |
| CA-11 | Quando seguro o OK, então ele aperta uma vez só; seta segurada continua andando. Numa TV que só avisa "desceu" ou só "apertou", cada aperto anda uma casa (RN-8) | OK repetido trocar de tela sozinho; seta que trava | sim |
| CA-12 | Dada uma TV pequena (1280 × 720, 960 × 540) com a ajuda aberta, então as setas alcançam todas as escolhas, e o botão escolhido vem para a tela, inteiro | escolha fora da tela | sim |
| CA-13 | Dada a janela "Sair do jogo?" aberta na partida, então a escolha fica nela, as duas respostas são alcançadas e o cachorrinho não anda (RN-5 vale mais que a RN-6) | seta mexer no jogo atrás da janela | sim |

## 4. Desempenho desde o desenho
Só trabalha quando uma tecla é apertada: mede os botões à vista (até 150 na maior tela) uma vez por tecla, em menos de 50 ms no Chromium 79. Sem laço de fundo.

## 5. Fatias
1. A peça e o Labirinto (dono, 01/Jan/2027). O dono testa na TV. 1b. FRUTA PODRE, TIJOLAÇO e Enigmatic, depois do teste dele. 2. Os outros sem 3D. 3. AQUA, H-rraaa, Mão na Massa e Nana Neném, com quem cuida deles.

## 6. Fora desta versão
Velha e Xadrez pelas setas (Jogoteca), teclado de nomes, desenhar com o controle na Rabiscolândia e o 3D na TV antiga.

## 7. Histórico
| Data | O que mudou |
|---|---|
| 31/Dez/2026 | Proposta escrita, nada construído |
| 01/Jan/2027 | O dono testou na TV (setas não mexem no menu) e mandou fazer no Labirinto. Fatia 1 reduzida ao Labirinto; critérios com a linha "Não pode" e o teste; RN-4 deixa o Voltar com cada jogo; RN-8 e RN-9 novas |
| 01/Jan/2027 | Revisão independente, uma rodada: "não pode publicar", 4 achados reproduzidos (2 médios, 2 baixos), cada um com teste vermelho antes do conserto: CA-11 a CA-13. Botão fora da tela dentro de uma caixa que rola passa a contar, e vem para a tela quando é escolhido |
| 02/Jan/2027 | O dono testou o Labirinto 0.4.3 na TV: "as setinhas funcionaram". A marca da escolha virou o atributo `data-tvk` (era a classe `tvk-on`); `start` ganhou `big` e `window`, e `from` um terceiro parâmetro (ficha `tv-tela-grande.md`) |
