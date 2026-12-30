# Peluqueria, cortar cabelo — fatia 17: a trança de lado

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #59.
De onde vem: o dono, em 30/Dez/2026: "Fazer trança de lado". Antes, em 29/Dez/2026, sobre a trança de frente: "com ele
fazendo parece que tá se transformando, uma metamorfose" (a trança nasce na raiz e cresce até o dedo) e "esse laranja
misturado com castanho, isso não faz sentido" (a trança tem a cor do cabelo dela).
Fichas de que esta depende: `estudio-fatia-16.md` (a cabeça de lado), `estudio-fatia-8.md`, `-10.md`, `-11.md` e
`-12.md` (a trança de frente: feita com ajuda, cresce da raiz, segue as tranças da cabeça, leva a cor da tinta).

## 1. O que é

Com a menina de lado e o cabelo penteado, a gaveta tem a trança. A criança toca no cabelo e a trança nasce na testa,
vai para trás por cima da orelha e desce atrás do ombro, até o dedo. Com boa parte feita, o resto se faz sozinho. O
botão de virar continua na gaveta com trança no cabelo: a trança feita de lado está lá de frente, e a feita de frente
está lá de lado.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado. Na TV o módulo não aparece (como
antes).

## 3. Números

| O quê | Valor |
|---|---|
| Pinturas novas no jogo | 2 (a trança de lado e os anéis dourados dela, que não levam tinta), cada uma em WebP e PNG: 4 arquivos, 234 mil bytes |
| Onde nascem as tranças de lado | 13 pontos na linha onde o cabelo encontra a testa e a têmpora, na frente da orelha (de 322, 226 a 528, 378, no palco de 1040 × 1400) |
| Altura de onde a trança de lado cai | 470 (abaixo da orelha) |
| Quanto custa a mais, para o caminho de uma mecha de lado, passar de uma trança pintada para outra | 40 vezes |
| Velocidade da mecha, quanto falta para o resto se fazer, tempo da ajuda | os da trança de frente: 900 pontos por segundo, 70 %, 0,8 s |
| Quanto de trança a outra vista tem depois de virar | a mesma parte do total, com folga de 2 pontos percentuais |
| Virar com trança, corte e tinta para levar | até 250 ms; até 1 s num aparelho 4 vezes mais lento (como na fatia 16) |
| Achar os caminhos da trança de lado, uma vez, quando a pintura chega | até 60 ms; até 240 ms num aparelho 4 vezes mais lento |

## 4. Regras

- **RN-55. De lado tem trança.** Com a menina de lado, o cabelo penteado e nada na mão, a gaveta tem o botão da trança,
  como de frente. O menino não tem pintura de lado nem de trança: nada muda para ele.
- **RN-56. A trança de lado nasce na testa.** Um toque no cabelo faz uma mecha de trança que nasce na linha da testa ou
  da têmpora, segue para trás pela cabeça acompanhando as tranças pintadas (não as corta na diagonal) e, da altura 470
  para baixo, desce reta até o dedo. Cresce na mesma
  velocidade que de frente, continua de onde estava quando o dedo desce mais, e termina sozinha depois que o dedo sai.
- **RN-57. O resto se faz sozinho.** Com 70 % da trança de lado feita, o resto se faz da raiz para as pontas, o cabelo
  solto vai embora e toca o som de cabelo pronto, uma vez. (De lado ela ainda não sorri: fatia 16, "Fora desta versão".)
- **RN-58. Com trança, as mesmas ferramentas.** De lado, com trança no cabelo, a gaveta tem pente, borrifador, secador,
  trança e o botão de virar. O pente desfaz a trança por onde passa e o cabelo solto volta ali. Não se corta, não se faz
  crescer e não se pinta cabelo trançado. O desfazer devolve o último gesto de trança ou de pente.
- **RN-59. Vira-se com trança.** O botão de virar aparece também com trança no cabelo, nas duas vistas, sem ferramenta na
  mão. (Muda a RN-43 da fatia 16, que escondia o botão com trança.)
- **RN-60. A trança é da cabeça inteira.** Depois de virar, a outra vista tem a mesma parte de trança feita: toda,
  nenhuma, ou a mesma fração, com folga de 2 pontos percentuais. O que falta é feito da raiz para as pontas, por cima da
  trança que a vista já tinha. O que sobra sai de baixo para cima: a trança fica acima de uma linha reta e macia (72
  pontos de esfumado) e o cabelo solto volta inteiro, como ele fica enquanto a trança está sendo feita (trança por cima
  do cabelo solto). Qual mecha foi feita não passa de uma vista para a outra: passa quanto.
- **RN-61. Ir e voltar não muda nada.** Virar e desvirar sem mexer na trança deixa as duas vistas como estavam, mecha
  por mecha.
- **RN-62. Uma cor só.** A trança tem a mesma cor nas duas vistas: a que ganhou na vista em que começou a ser feita
  (a cor da tinta que a maior parte do cabelo à vista tem, ou nenhuma). Enquanto há trança no cabelo a cor não muda, e
  a cada virada a outra vista fica com a cor da vista de onde se veio, também quando a parte de trança é a mesma de
  antes (trança desfeita, cabelo pintado e trança refeita). O desfazer devolve a trança na cor que ela tinha.
  Os anéis dourados não levam tinta.
- **RN-63. Desfazer é da vista.** A trança que chegou da outra vista não se desfaz ali; na vista em que foi feita, o
  desfazer continua valendo depois de ir e voltar.
- **RN-64. Pronto é de frente.** Tocar no pronto estando de lado com trança mostra a revelação de frente, com a trança.
- **RN-65. Cliente novo, sem trança.** Um cliente que senta chega sem trança nas duas vistas.
- **RN-66. É a mesma menina.** De lado a trança tem a cor de cabelo escolhida na entrada, e a pele fica de fora: rosto,
  orelha e pescoço nunca são cobertos nem pintados pela trança.
- **RN-67. Sem a pintura, sem a trança de lado.** Se as pinturas da trança de lado não chegarem, de lado a gaveta não
  tem a trança, o botão de virar some enquanto houver trança no cabelo (ela não teria como aparecer de lado) e o resto
  do jogo é o mesmo. Se a pintura da trança de frente não chegar, não há trança na gaveta nem de frente nem de lado
  (o pronto mostra de frente, e ela não teria como aparecer ali).

## 5. Desempenho desde o desenho

As duas pinturas novas chegam com as outras da vista, depois que o salão está pronto. Os caminhos da trança de lado são
achados uma vez, quando a vista é montada. Virar com trança faz uma conta só quando a quantidade de trança mudou desde a
última virada: acha, por tentativas sobre uma lista que já existe (as células em ordem a partir da raiz), até onde a
trança vai na outra vista, e pinta o cabelo uma vez. Nada de novo acontece embaixo do dedo.

## 6. Critérios de aceite

Testes em `peluqueria/teste/estudio-lado-tranca.test.js`, salvo onde se diz outro arquivo.

- **CA-117** (RN-55, RN-67). Dado o jogo, quando se leem as listas, então a linha da vista da menina tem a pintura da
  trança, a dos anéis, o lugar da mãozinha, as raízes e a altura de onde o cabelo cai; os 4 arquivos existem e estão na
  lista de arquivos guardados no aparelho.
- **CA-118** (RN-55). Dada a menina de lado com o cabelo penteado, então o botão da trança está na gaveta; com ele na
  mão a mãozinha aparece em cima do cabelo, nunca do rosto.
- **CA-119** (RN-56). Dada a menina de lado com a trança na mão, quando se toca no cabelo atrás do ombro, então há
  trança na linha da testa, no dedo e no caminho entre os dois (acima da orelha), e não há trança longe do caminho.
- **CA-120** (RN-56). Dado o mesmo toque com o relógio da página na mão do teste, então a mecha ainda não chegou ao dedo
  logo depois do toque e chega no tempo que a velocidade dá.
- **CA-121** (RN-57). Dada a menina de lado, quando se trança o bastante, então a trança fica completa, o cabelo solto
  ao lado dela some, e o som de cabelo pronto toca uma vez.
- **CA-122** (RN-58). Dada a menina de lado com a trança completa e nada na mão, então a gaveta tem pente, borrifador,
  secador, trança e virar, e nada mais; o pente desfaz a trança onde passa e o cabelo solto volta ali; o desfazer
  devolve a trança.
- **CA-123** (RN-59, RN-60). Dada a trança completa feita de lado, quando se vira, então de frente a trança está
  completa. E o contrário: completa feita de frente, completa de lado.
- **CA-124** (RN-60). Dada uma mecha de trança feita de lado, quando se vira, então de frente há a mesma parte de trança
  (folga de 2 pontos), ela está junto da testa e não nas pontas. E o contrário, de frente para o lado.
- **CA-125** (RN-61). Dada uma mecha feita de lado, quando se vira e se desvira sem tocar no cabelo, então de lado a
  imagem é a mesma de antes e a quantidade de trança é exatamente a mesma; de frente também, na ida e volta seguinte.
- **CA-126** (RN-60). Dada uma mecha feita de frente até a ponta, quando se vira, se faz mais trança de lado e se
  desvira, então a mecha de frente continua lá até a ponta e de frente há a parte de trança que há de lado.
- **CA-127** (RN-60). Dada a trança completa, quando de lado o pente desfaz uma parte e se vira, então de frente falta a
  mesma parte, tirada das pontas: nas pontas não há trança, a meio caminho o cabelo solto voltou debaixo da trança
  que saiu, e junto da testa a trança continua.
- **CA-128** (RN-63). Dada uma mecha feita de lado, quando se vira, então de frente não há o que desfazer; de volta ao
  lado, o desfazer tira a mecha, e virando de novo não há trança de frente.
- **CA-129** (RN-62). Dado o cabelo pintado de rosa de lado e a trança completa feita de lado, então a trança de lado é
  rosa, os anéis continuam dourados, e virando a trança de frente é rosa.
- **CA-130** (RN-64). Dada a trança completa feita de lado, quando se toca no pronto, então a revelação é de frente, com
  a trança completa.
- **CA-131** (RN-65). Dada a trança feita de lado, quando a menina senta de novo, então não há trança de frente nem de
  lado, e de lado a gaveta é a do cabelo penteado.
- **CA-132** (RN-66). Dada a menina de cabelo preto escolhido na entrada, com a trança completa de lado, então a trança
  é escura e os anéis, dourados. Com a trança completa, bochecha, orelha e pescoço não têm trança por cima.
- **CA-133** (seção 3). Dada a trança completa de lado, com corte e tinta feitos antes, então virar leva até 250 ms, e
  até 1 s com o processador 4 vezes mais lento; achar os caminhos da trança de lado levou até 60 ms.
- **CA-134** (RN-67). Dadas as pinturas da trança de lado que nunca chegam, então de lado a gaveta não tem a trança;
  com trança feita de frente não há botão de virar; nada falha.
- **CA-135** (RN-60, guarda). No motor, o que ele guarda de um cliente para a trança de lado não usa nome que a linha
  do cliente ou da vista usa (`estudio-lado.test.js`, CA-109, e `estudio-arquivos.test.js`), e não há segundo nome
  igual no arquivo (CA-39).
- **CA-136** (RN-56). Dada a menina de lado, quando o dedo toca o alto da cabeça com a trança, então a mecha passa pelos
  pontos ao longo da trança pintada em que nasceu e não passa pelos pontos da linha reta entre a testa e o dedo, que
  corta as tranças.
- **CA-137** (RN-60). Dada a trança completa feita de frente e a maior parte dela tirada com o pente de lado, quando a
  menina volta a ficar de frente, então a parte de trança é a mesma (folga de 2 pontos), o cabelo solto está inteiro em
  todas as linhas de uma rede de pontos sobre o cabelo (nenhum pedaço faltando), e a trança está inteira nas linhas de
  cima, some em no máximo 9 linhas seguidas (90 pontos) e não existe nas de baixo.
- **CA-138** (RN-62). Dada menos da metade da cabeça pintada de frente e a trança feita ali (sem a cor da tinta),
  quando a menina vira de lado, onde todo o cabelo à vista é pintado, então a trança continua sem a cor da tinta,
  também depois de o pente tirar a trança inteira num gesto só e o desfazer devolvê-la.
- **CA-139** (RN-56). Dada a menina de lado, quando o dedo toca o cabelo atrás do ombro com a trança, então, abaixo da
  altura de onde o cabelo cai, a mecha está na coluna do dedo e não numa coluna afastada dela.
- **CA-140** (RN-62). Dada a trança completa feita de frente, quando de lado o pente a tira inteira, o cabelo é pintado,
  a trança é refeita inteira e a menina vira, então de frente a trança tem a cor da tinta.
- **CA-141** (RN-60). Dada a trança completa feita de lado e parte dela tirada com o pente de frente, quando a menina
  volta a ficar de lado, então vale o mesmo do CA-137, de lado.
- **CA-142** (RN-67). Dada a pintura da trança de frente que nunca chega, então a gaveta não tem a trança nem de frente
  nem de lado, e nada falha.

Critérios antigos que mudam: com a RN-59, o CA-96 da fatia 16 (`estudio-lado.test.js`) dizia que o botão de virar não
aparece com trança; passa a dizer que aparece. Com a RN-55, o CA-97 da fatia 16 dizia que de lado a trança não está na
gaveta (RN-46 daquela ficha); passa a dizer que está. Dois testes da trança de frente que tiram dados da linha da
menina (CA-31 da fatia 10 e CA-45 da fatia 11) conferiam o arquivo inteiro de listas; passam a conferir só a linha dela,
porque a vista agora tem as suas raízes e a sua altura. O CA-6 da fatia 8 (CA-61 da fatia 12, `estudio-tranca.test.js`) listava os botões
da gaveta com trança; a lista ganha o botão de virar (RN-59). Os testes da trança de frente que listam os botões da gaveta com trança
ganham o botão de virar na lista.

## 7. Fora desta versão

Sorriso, susto e piscar de lado. Passar para a outra vista qual mecha foi feita (passa quanto). O outro lado, as
costas e de cima. O menino de lado e a trança no menino. A revelação de vários ângulos. Um som próprio de trançar
(pedido ao SonarONE). Trançar uma trança de cada vez na largura exata de cada trança pintada.

## 8. Histórico

- 30/Dez/2026: ficha escrita. A pintura da trança de lado (`frentes/passagens/materiais/estudio-lado/gerado/girl-side-braids.png`,
  paga na fatia 16) foi recortada para o palco por programa (`side.py`, na mesma pasta: a trança tem cor de pele na
  sombra, então é separada pela textura, e todo o cabelo curtinho da cabeça fica debaixo dela) e conferida de perto por
  cima da cabeça de cabelo curtinho: nenhuma pele grudada na borda, nenhum furo, 4 anéis dourados. A cor foi comparada
  com a do cabelo solto de lado, claridade por claridade: é a mesma, não precisou de acerto. Nenhum crédito gasto.
- 30/Dez/2026, lugares dos testes medidos na tela: os pontos do CA-119, do CA-127, do CA-129 e do CA-132 foram medidos
  com o jogo aberto depois do código (a coluna que a mecha cruza, o ponto de trança tirada pelo pente, os limites de
  claridade e de dourado); nenhuma regra mudou.
- 30/Dez/2026, a mecha segue a trança pintada: o caminho mais curto pelo cabelo cortava as tranças do alto da cabeça
  na diagonal e a mecha saía em pedaços feios. Agora o caminho de lado "paga" para atravessar a linha escura entre duas
  tranças pintadas (`pays` na linha da vista, e `tolls` e `priced` no motor; de frente nada mudou, a linha da menina
  não tem `pays`). Com 12 vezes a mecha do alto da cabeça ainda descia cortando três tranças; olhando quatro ajustes
  lado a lado na tela ficou 40 vezes. A conta dos caminhos, que passava de 120 ms com o preço, foi refeita com uma
  fila de prioridade e fica em cerca de 20 ms.
- 30/Dez/2026, cabelo solto que volta: na primeira versão, quando a outra vista ficava com menos trança, o cabelo solto
  voltava em todo lugar em que a trança saía, e sobravam manchas de cabelo no ar perto das pontas. Passou a voltar só
  debaixo da trança que saiu (RN-60).
- 30/Dez/2026, bateria inteira do jogo: quatro testes antigos mudaram, todos ditos em "Critérios antigos que mudam"
  (o botão de virar aparece com trança; de lado a gaveta tem a trança; a gaveta com trança ganhou o botão de virar no
  CA-6 da fatia 8; dois testes que liam o arquivo de listas inteiro passam a ler só a linha da menina).
- 30/Dez/2026, erros plantados: 16 erros, um por vez, numa cópia. Onze foram pegos de primeira. Cinco escaparam e
  cada um ganhou teste: a mecha que corta as tranças (CA-136), o cabelo solto que volta ao lado das tranças (CA-137),
  a cor que muda com trança no cabelo (CA-138), a mecha fora da coluna do dedo (CA-139) e a trança que chega numa
  vista que tinha o que desfazer (o CA-128 passou a conferir isso nas duas direções).
- 30/Dez/2026, revisão independente (uma rodada, conversa nova, sem contexto): "não pode publicar", 5 achados
  reproduzidos (2 altos, 1 médio, 2 baixos), no limite do método. Cada um de código ganhou teste vermelho antes do
  conserto. (1) Alto: trança desfeita, cabelo pintado e trança refeita numa vista ficava com a cor antiga na outra,
  porque a virada só levava a trança quando a quantidade mudava; agora a cor vai a cada virada (RN-62, CA-140).
  (2) Alto: quando a outra vista ficava com menos trança, o cabelo solto voltava só debaixo da trança que saía, em
  retalhos com borda em degraus. Duas saídas foram olhadas em foto, com 25 %, 50 % e 75 % de trança: uma linha reta com
  o cabelo solto só abaixo dela (deixava um degrau de cabelo na altura da linha, como o pente deixa) e a que ficou: a
  trança acima de uma linha reta com esfumado largo e o cabelo solto inteiro por baixo (RN-60 reescrita; CA-137
  reescrito, que antes pedia o contrário; CA-141; o CA-127 deixou de medir um ponto de trança no meio do cabelo).
  (3) Médio: desfazer depois de o pente tirar a trança inteira devolvia a trança na cor da tinta daquela vista; o
  desfazer agora devolve a cor que a trança tinha (cada gesto guarda a cor; CA-138). (4) Baixo: sem a pintura da
  trança de frente, a trança feita de lado era revelada de lado no pronto; agora, sem a pintura de frente, não há
  trança em nenhuma vista (RN-67, CA-142). (5) Baixo: faltava o registro da entrega no `AGENTS.md`; escrito.
  Fica como estava, conhecido: o pente, na própria vista, deixa o cabelo solto com a borda de cima reta (é o pente
  desde a 0.17.0; fora desta fatia).
