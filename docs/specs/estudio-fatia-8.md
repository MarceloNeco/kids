# Peluqueria, cortar cabelo — fatia 8: a trança feita com ajuda

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #49.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 11, item 20; página 3, acréscimo de 28/Dez/2026).
Pedido do dono (28/Dez/2026), com um desenho do penteado: "Tem q ter esse corte pra fazer (com ajuda)". E antes
(27/Dez/2026): "fazer escova, ou fazer cachos, ou cabelo pra festa e penteados bonitos, tranças". Em 28/Dez/2026:
"Pode seguir com os penteados, começando pela trança". O desenho de referência tem o rosto de uma pessoa de
verdade: ficou só em palavras e não foi guardado. Pintura nova: uma, 480 créditos, já paga com o "pode" geral do
dono de 28/Dez/2026 (4.140 do teto de 4.500).

> 29/Dez/2026, fatia 12 (`estudio-fatia-12.md`): mudaram a RN-5 e o CA-6 (borrifador e secador ficam na gaveta com
> trança), a RN-7 e o CA-9 (a trança de cabelo pintado tem a cor da tinta) e a RN-8 (a água funciona com trança).

## 1. O que é

Com o cabelo já penteado, a gaveta da menina tem um botão de trança. Com ele na mão, a criança passa o dedo pelo
cabelo e, por onde o dedo passa, o cabelo solto vira trança: trancinhas rentes à cabeça, da testa para trás, que
continuam soltas e compridas na frente dos ombros, algumas com anéis dourados. A ajuda é esta: a criança não precisa
passar em tudo. Com boa parte feita, o resto se trança sozinho, a cliente sorri e toca a comemoração. O pente
desfaz a trança por onde passa, e o botão de desfazer volta um gesto.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Pintura da trança | uma por cliente que a tem, na folha do palco (1040 × 1400), só o cabelo; hoje só a menina |
| Dedo com a trança | o cabelo vira trança num círculo de 60 pontos de raio em volta do dedo, com beirada macia de 24 |
| Ajuda | com 70 % da trança feita, o resto se faz sozinho na hora |
| Pente na trança | desfaz num círculo de 70 pontos de raio; com 3 % ou menos da trança sobrando, o resto se solta; sem trança nenhuma, a gaveta volta a ser a do cabelo penteado |
| Desfazer | um gesto de trança ou de pente é um passo do desfazer, dentro dos mesmos 10 passos |
| Sorriso | 1,3 s, o mesmo do cabelo que acabou de ficar arrumado |

## 4. Regras

- **RN-1.** O botão da trança é uma ferramenta da lista de `clients.js` (`needs: 'braid'`): só aparece na gaveta de
  um cliente cuja linha tem a pintura `braid`, e só com o cabelo penteado. O menino de hoje não tem.
- **RN-2.** Com a trança na mão, o dedo sobre o cabelo faz a trança aparecer por onde passa, e o cabelo solto some
  no mesmo lugar (o da frente e o de trás). Fora do cabelo o dedo não faz nada.
- **RN-3.** A trança é a pintura, nunca um desenho feito por código. A beirada do que já foi trançado é macia.
- **RN-4.** Com 70 % da trança feita, o resto se faz sozinho, a cliente sorri e toca o som de cabelo arrumado, uma
  vez por trança completada.
- **RN-5.** Enquanto houver trança no cabelo, a gaveta tem só: pente, trança, desfazer e pronto. Tesoura, máquina,
  tônico, borrifador, secador e tinta voltam quando não há mais trança. Assim nenhuma ferramenta fica na mão sem
  fazer nada.
- **RN-6.** O pente, com trança no cabelo, desfaz a trança por onde passa e o cabelo solto volta ali, como estava
  (cortado onde foi cortado, pintado onde foi pintado).
- **RN-7.** Nesta versão a trança tem sempre as cores da própria pintura, também em cabelo pintado com tinta: a tinta
  não passa para a trança, não mancha a pele nem os anéis, e volta com o cabelo solto quando o pente desfaz a trança.
- **RN-8.** O cabelo que já estava molhado dá trança com a mesma aparência de molhado. Com trança no cabelo não se
  molha nem se seca (seção 7).
- **RN-9.** Desfazer volta um gesto de trança ou de pente inteiro, inclusive o que a ajuda completou.
- **RN-10.** Uma cliente que se senta de novo chega sem trança.
- **RN-11.** A revelação (Pronto) mostra a cliente com a trança que tem.
- **RN-12.** A mãozinha mostra onde passar o dedo na primeira vez que a trança é pega numa visita, no alto do
  cabelo, nunca sobre o rosto, e some no primeiro toque que faz trança. O lugar dela é dito pela linha do cliente
  (`plait`), e a ferramenta diz que tem lugar próprio (`hand`).
- **RN-13.** Som: o dedo que trança toca o som de pentear enquanto anda; nada fica tocando com o dedo fora da tela.
  Nenhum som novo. O som de esfregar o cabelo (`rub`) pode servir a mais de uma ferramenta que esfrega o cabelo; todo
  outro som continua sendo de uma coisa só (a conferência é do teste CA-2 da fatia 3). O som próprio de trançar está
  pedido ao SonarONE em `frentes/recados/`.
- **RN-14.** O motor e a tela não nomeiam cliente nem pintura. Sem a pintura da trança (não chegou), não há botão
  de trança e o resto funciona.
- **RN-15.** Um toque que só encosta a beirada macia do dedo, sem chegar a fazer trança, não deixa nada na tela nem
  no desfazer, haja ou não trança em outro lugar do cabelo.
- **RN-16.** Com trança no cabelo, tesoura, máquina, tônico e tinta não mudam o cabelo, mesmo se estivessem na mão.
- **RN-17.** Nada mais muda: o Desafio Rápido, a pia, o corte, a tinta, a água e os testes de hoje.
- **RN-18.** Com um botão a mais, a gaveta do cabelo penteado continua com no máximo duas fileiras no celular em pé
  (de 320 pontos de largura para cima) e não tampa o rosto: os botões da barra ficam um pouco menores no celular em pé
  (52 pontos até 430 de largura, 46 até 340; nunca menos que 44). Os testes das fatias anteriores que conferem a
  gaveta da menina passam a esperar o botão da trança no fim dela; nenhuma outra expectativa deles muda.
- **RN-19.** Na pintura, nenhuma trança afina no meio (um anel tirado pela metade no recorte deixa a roupa aparecer
  no lugar).

## 5. Desempenho desde o desenho

Volume: uma pintura a mais por cliente que tem trança (hoje uma, até 100 KB em WebP), buscada com as outras do
cliente. Nada cresce com o uso. Sob o dedo só é refeito o pedaço da tela em volta do dedo; a folha grande da trança
não é escrita e lida sob o dedo. Orçamento: um movimento do dedo com a trança custa até 6 ms num computador comum (o
mesmo teto do pente), e parada a tela não redesenha nada. Não medido em celular de verdade.

## 6. Critérios de aceite

- **CA-1.** Dado a menina com o cabelo penteado, quando a gaveta aparece, então há um botão de trança, com nome em
  português, inglês e espanhol. Dado o menino, então não há.
- **CA-2.** Dado a menina com o cabelo bagunçado, então não há botão de trança.
- **CA-3.** Dado a trança na mão, quando o dedo passa pelo cabelo, então a trança aparece na tela por onde ele
  passou e não aparece longe dele; o cabelo solto some ali.
- **CA-4.** Dado a trança na mão, quando o dedo passa fora do cabelo, então nada muda.
- **CA-5.** Dado o dedo passando pelo cabelo, quando 70 % da trança está feita, então o resto se faz sozinho, a
  cliente sorri e a comemoração toca uma vez.
- **CA-6.** Dado trança no cabelo, então a gaveta tem pente, trança, desfazer e pronto, e não tem tesoura, máquina,
  tônico, borrifador, secador nem tinta; em celular pequeno em pé e deitado, nas três línguas, todo botão está
  inteiro na tela, com tamanho de toque, sem cobrir outro nem o rosto.
- **CA-7.** Dado trança no cabelo, quando o pente passa, então a trança some ali e o cabelo solto volta; sem trança
  nenhuma, a gaveta volta a ter tesoura, máquina, tônico e tinta.
- **CA-8.** Dado um gesto de trança, quando se toca em desfazer, então a trança daquele gesto some, inclusive a que
  a ajuda completou.
- **CA-9.** Dado o cabelo todo pintado de uma cor, quando vira trança, então a trança inteira tem as cores da sua
  pintura, sem tinta nela, na pele nem nos anéis; e quando o pente desfaz a trança, o cabelo pintado volta como era.
- **CA-10.** Dado o cabelo molhado, quando vira trança, então a trança na tela é mais escura que a trança seca.
- **CA-11.** Dado a trança completa, quando se toca em Pronto, então a revelação mostra a trança.
- **CA-12.** Dado a menina com trança, quando ela se senta de novo, então chega sem trança.
- **CA-13.** Dado a trança pega pela primeira vez na visita, então a mãozinha aparece no alto do cabelo, fora do
  rosto, e some no primeiro toque que faz trança.
- **CA-14.** Dado o dedo trançando, então o som de pentear toca; com o dedo fora da tela nada fica tocando; com o
  som desligado nada toca.
- **CA-15.** Dado que a pintura da trança não chega, então não há botão de trança, nenhum erro, e o corte funciona.
- **CA-16.** Dado o dedo trançando, então um movimento custa pouco (teto da seção 5), refaz só o pedaço da tela em
  volta do dedo (no máximo um décimo de uma folha) e, parada, a tela não é redesenhada.
- **CA-17.** Arquivos: a pintura da trança existe em WebP e PNG, está na lista que o aparelho guarda, e o motor e a
  tela não a nomeiam.
- **CA-18.** A pintura da trança não tem ponta reta: cada trança termina numa ponta própria, arredondada, em altura
  diferente das vizinhas, não tem buraco no meio e nenhuma trança afina no meio.
- **CA-19.** Dado a menina de cabelo penteado, em celulares em pé de 320 por 480 a 412 por 800, então a gaveta tem no
  máximo duas fileiras, cada botão inteiro, com 44 pontos ou mais, sem encostar em outro, e o rosto fica acima dela.
- **CA-20.** Dado uma trança já feita num lado do cabelo, quando o dedo toca só com a beirada macia no outro lado,
  então nada aparece na tela ali e o desfazer não ganha passo; um toque que faz trança é um passo.
- **CA-21.** Dado trança no cabelo, quando a tesoura, a máquina, o tônico ou a tinta são dados ao motor e o dedo
  passa, então o cabelo, a tinta, o desfazer e a trança ficam como estavam.

## 7. Fora desta versão

Trança no menino e em outros clientes (precisa de pintura); outros penteados (maria-chiquinha, coque abacaxi,
cachos, escova); escolher entre vários penteados; trança feita trança por trança, com o dedo seguindo cada uma;
cortar ou pintar a trança depois de pronta; trança do tamanho do cabelo que foi cortado (hoje a trança vem sempre
inteira, mesmo em cabelo cortado curto); trança vista de lado e de trás; som próprio de trançar (pedido ao SonarONE
em `frentes/recados/`).

Ficam para a fatia seguinte (trança com tinta e água, `peluqueria/PENDENCIAS.md` #50): a trança da cor da tinta do
cabelo, inteira, até as pontas, com os anéis dourados e sem tinta na pele; e o borrifador e o secador com trança no
cabelo, valendo na trança toda (hoje uma trança feita em cabelo molhado fica molhada até ser desfeita).

## 8. Histórico

- 28/Dez/2026: ficha escrita. A pintura da trança foi encaixada no palco pelo rosto, como a do cabelo bagunçado, e
  as pontas, que terminavam num corte reto no fim da folha gerada, ganharam cada uma a sua ponta (`braid.py` e
  `tips.py` em `frentes/passagens/materiais/estudio-tranca/`).
- 28/Dez/2026: acertos feitos com os testes e olhando a tela, antes do commit do código: o resto da trança se faz
  na hora (era em 0,45 s); a mãozinha fica em (500, 112) e a câmera da trança mostra até 890, para a mão não encostar
  na testa num celular deitado; o som de esfregar pode servir a duas ferramentas (RN-13); o motor guarda o que faz em
  nomes próprios, nunca num nome que a linha da cliente usa (a mãozinha perdia o lugar; guarda em `estudio-arquivos`).
- 28/Dez/2026: testes apertados depois dos erros plantados, antes da revisão: no CA-4 o dedo passava fora da tela
  (agora passa ao lado do cabelo, dentro da tela); o CA-5 confere que uma trança que nunca foi desfeita não é
  comemorada de novo; o CA-7 confere que um restinho de trança nas pontas vai embora sozinho; o CA-16 mede quanto da
  folha um movimento refaz.
- 28/Dez/2026: a bateria completa acusou o que os testes da fatia não viam: com o botão da trança a gaveta da menina
  passava a três fileiras e tampava o rosto num celular de 320 por 480 (teste da segunda fatia, CA-20). Entraram a
  RN-18 e o CA-19 (teste vermelho antes), os botões da barra ficaram menores no celular em pé, e cinco testes antigos
  da gaveta da menina passaram a esperar o botão da trança.
- 28/Dez/2026: a revisão independente segurou a fatia ("não pode publicar") com 8 falhas reproduzidas. Passou do
  limite de 5 do método: em vez de consertar todas, a fatia foi quebrada. Ficam aqui a trança, a ajuda, o pente, o
  desfazer e a revelação; a tinta na trança e a água na trança saem para a fatia seguinte (RN-5, RN-7, RN-8, CA-6 e
  CA-9 reescritos; seção 7). Do que ficou, cada falha ganhou teste antes do conserto: a beirada do dedo com outra
  trança no cabelo (RN-15, CA-20), a guarda de RN-16 que não tinha teste (CA-21) e o anel pela metade na pintura
  (RN-19, CA-18).
- 28/Dez/2026: o conserto da beirada do dedo levou duas tentativas. A primeira (desfazer o gesto que não levou
  nenhuma célula além da metade) não bastou: o teste que anda o dedo até o cabelo de um em um ponto mostrou que há
  células que podem ser trançadas e não têm nada para mostrar (a margem em volta da pintura da trança), e um toque
  ali criava um passo de desfazer sem nada na tela. Agora um gesto só conta quando uma célula com algo para ver
  (tinta da trança ou cabelo solto à vista) virou trança ou deixou de ser; senão o que ele tocou volta como estava.
  O CA-20 foi reescrito duas vezes antes de ficar certo (a primeira versão passava no código antigo) e está em commit
  próprio, vermelho no código anterior. No CA-18, a conta de "trança que afina" passou a contar a beirada macia e a
  ignorar grãos de um ou dois pontos. O anel foi refeito espelhando a metade que sobrou (`ring.py`, em
  `frentes/passagens/materiais/estudio-tranca/`), conferido ampliado.
- 29/Dez/2026: **a RN-2 e o número "Dedo com a trança" (círculo de 60 pontos embaixo do dedo) foram trocados pela
  fatia 10** (`docs/specs/estudio-fatia-10.md`), a pedido do dono ("com ele fazendo parece que tá se transformando,
  uma metamorfose"): a trança agora cresce da raiz até o dedo, por cima do cabelo solto, que só sai com a ajuda. O
  resto desta ficha continua valendo (ajuda aos 70 %, pente, desfazer, gaveta, o que fica fora). Os testes desta
  ficha que mediam o círculo embaixo do dedo (CA-3, CA-5, CA-8, CA-20) passaram a medir a regra nova, com o mesmo
  nome de critério.
