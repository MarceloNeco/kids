# Peluqueria, cortar cabelo — fatia 16: a cabeça de lado

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #58.
De onde vem: o dono, em 27/Dez/2026: "pedir para virar a cabeça sem fazer o movimento do 3D. Simplesmente olhar por outro
ângulo e cortar". Em 29/Dez/2026: "Pode subir pra 6.500 e pintar a cabeça de lado" e "Ficou muito bonito essa menina de
lado". Em 30/Dez/2026, à conta que assumiu a Peluqueria: "Pintar as três de lado".
Quadro: `docs/quadro-de-projeto/estudio-de-corte/2-fluxo-de-dados.md`, seção 3 (aprovada): cada vista tem as suas
pinturas e a sua grade de cabelo, e o corte passa de uma para a outra.

## 1. O que é

No salão, com o cabelo já penteado, um botão vira a cabeça da menina: ela aparece de lado, olhando para a esquerda da
tela, na mesma hora, sem giro. De lado dá para cortar, raspar, fazer crescer, molhar, secar e pintar como de frente.
Outro toque no botão e ela está de frente de novo. O que foi feito numa vista aparece na outra.

É a primeira das outras vistas. As pinturas da cabeça de lado com tranças e sorrindo já existem
(`frentes/passagens/materiais/estudio-lado/`) e entram nas fatias seguintes.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado. Na TV o módulo não aparece (como
antes).

## 3. Números

| O quê | Valor |
|---|---|
| Vistas a mais | 1: a menina de lado (o menino não tem pintura de lado: sem botão) |
| Pinturas novas no jogo | 2 (corpo de cabelo curtinho e cabelo comprido, de lado), cada uma em WebP e PNG: 4 arquivos, 479 mil bytes |
| Tamanho da cabeça de lado | um terço maior que a de frente (ela é vista mais de perto); sobrancelha na altura 320 do palco, como a de frente; o corpo vai até embaixo do palco, como o de frente |
| O que o lado mostra do cabelo de frente | a metade esquerda dela: na tela de frente, do meio da cabeça (520) até a borda direita do cabelo (745) |
| Colunas do lado que mostram essa metade | 292 (a frente do cabelo, na testa) a 874 (atrás da cabeça) |
| Alturas que se correspondem (lado ↔ frente) | topo 95 ↔ 114; sobrancelha 320 ↔ 320; queixo 593 ↔ 505; pontas 1038 ↔ 674 |
| Tempo de virar | até 250 ms de trabalho do programa no computador dos testes; até 1 s com o processador 4 vezes mais lento |
| Memória a mais | 3 folhas do tamanho do palco, só depois que as pinturas de lado chegam (sem teste: o navegador dos testes não diz quanta memória as folhas ocupam; conferido lendo `build`) |

## 4. Regras

- **RN-43. O botão de virar.** Aparece no salão quando o cabelo está penteado, sem trança, sem ferramenta na mão, o
  cliente tem pintura de lado e ela já chegou ao aparelho. Fica junto das ferramentas, depois delas, e entra nas fileiras
  delas: no celular em pé a gaveta continua com duas fileiras no máximo, e no celular deitado pequeno, com uma. O botão
  da pia só aparece com o cabelo bagunçado: os dois nunca aparecem juntos. Tem desenho, sem texto, e nome nos três
  idiomas para quem usa leitor de tela.
- **RN-44. Virar é trocar de pintura.** Um toque e o cliente aparece de lado; outro toque, de frente. Não há animação
  de giro. A gaveta de ferramentas, o desfazer e o pronto continuam no lugar.
- **RN-45. É a mesma menina.** De lado ela tem a cor de pele e a cor de cabelo escolhidas na entrada. Rosto, orelha e
  pescoço ficam à vista; o cabelo comprido passa por trás da orelha.
- **RN-46. As ferramentas valem de lado.** Tesoura (aos poucos, em três passadas), máquina, tônico, borrifador, secador,
  tinta e desfazer funcionam de lado como de frente. O cabelo cortado cai. A trança não está na gaveta de lado.
- **RN-47. O corte acompanha.** O lado mostra a metade esquerda dela. O que se corta ou faz crescer nessa metade numa
  vista aparece na outra, na altura que corresponde (tabela da seção 3). A outra metade, que de lado não se vê, não muda
  com o que se faz de lado. Vale para todo cabelo que não está mais à vista: o que foi cortado e o que caiu porque
  nada mais o segurava (um corte inclinado derruba as mechas de fora sem cortá-las).
- **RN-48. A tinta e a água acompanham.** O cabelo pintado nessa metade numa vista está pintado na outra, da mesma cor; o
  cabelo molhado numa está molhado na outra. A borda da tinta que chega é tão lisa quanto a da tinta passada na própria
  vista, e a tinta de uma vista só é refeita onde a outra mudou: nunca por causa da metade que não se vê.
- **RN-49. Ir e voltar não muda nada.** Virar e desvirar sem mexer no cabelo deixa as duas vistas como estavam.
- **RN-50. Desfazer é da vista.** O desfazer devolve o último gesto feito na vista em que se está. O que chegou da outra
  vista não se desfaz ali: para isso, desvira-se.
- **RN-51. Pronto é de frente.** Tocar no pronto estando de lado mostra a revelação de frente, sorrindo, com o que foi
  feito de lado.
- **RN-52. Cliente novo, cabelo inteiro.** Um cliente que senta, o mesmo ou outro, chega de frente, com o cabelo inteiro
  e da sua cor nas duas vistas, sem nada para desfazer; também quando o cliente de antes saiu estando de lado (pela
  casinha ou pelo voltar do celular).
- **RN-53. Sem a pintura, sem o botão.** As pinturas de lado são pedidas depois que o salão está pronto e não atrasam a
  entrada. Enquanto não chegam, e se nunca chegarem, não há botão e o resto do jogo é o mesmo.
- **RN-54. Vista é dado.** A vista é uma linha da lista `views` de `clients.js` (de quem é, as pinturas, o contorno da
  pele, o que ela mostra do cabelo do cliente). O motor e a tela não citam nome de cliente nem de vista.

## 5. Desempenho desde o desenho

As pinturas de lado só são abertas depois que o salão está pronto. Virar passa o corte só das mechas que mudaram desde
a última virada (um número por mecha e por camada), refaz a máscara dessas mechas e pinta o cabelo uma vez. A tinta
passa inteira só quando mudou. Nenhum trabalho novo acontece embaixo do dedo.

## 6. Critérios de aceite

- **CA-96.** Dada a menina sentada e penteada, sem ferramenta na mão, então o botão de virar está à vista, com nome em
  português, inglês e espanhol; com o cabelo bagunçado, com uma ferramenta na mão ou com trança no cabelo ele não está;
  com o menino ele não está.
- **CA-97.** Dado um toque no botão, então quem está na cadeira é a vista de lado, a pintura do corpo é a de lado e há
  cabelo à vista atrás da orelha; dado outro toque, então é a menina de frente. Nenhuma das duas trocas espera animação.
- **CA-98.** Dadas a pele negra e o cabelo preto escolhidos, quando se vira, então a bochecha de lado tem a cor da
  bochecha de frente, o cabelo de lado é escuro, e a camiseta continua branca.
- **CA-99.** Dado um corte de máquina de frente, atravessando o cabelo da direita da tela abaixo do queixo, quando se
  vira, então de lado não há cabelo abaixo da altura que corresponde, o cabelo de cima continua, e de frente a metade
  da esquerda da tela continua inteira.
- **CA-100.** Dado um corte de máquina de lado, atravessando o cabelo abaixo da orelha, quando se desvira, então de
  frente o cabelo da direita da tela acaba na altura que corresponde e o da esquerda continua inteiro.
- **CA-101.** Dados cortes diferentes nas duas metades, quando se vira e desvira duas vezes sem mexer, então o cabelo à
  vista de frente é o mesmo de antes, célula por célula contada, e o de lado é o mesmo da primeira virada.
- **CA-102.** Dado de lado, uma passada da tesoura deixa o cabelo ali mais ralo e ainda com cabelo; três passadas no
  mesmo lugar cortam; cabelo cai.
- **CA-103.** Dado um corte levado para o lado, quando o tônico passa ali de lado e se desvira, então de frente o cabelo
  cresceu de volta.
- **CA-104.** Dada tinta azul passada de frente só no cabelo da direita da tela, quando se vira, então há cabelo azul de
  lado; dada tinta só no cabelo da esquerda da tela, então não há. Dada tinta passada de lado, quando se desvira, então
  há cabelo pintado na direita da tela e nenhum na esquerda. O cabelo molhado de frente está molhado de lado.
- **CA-105.** Dado um corte feito de frente e outro de lado, quando se toca em desfazer de lado, então volta o corte
  feito de lado e fica o que veio da frente.
- **CA-106.** Dado um corte feito de lado, quando se toca no pronto, então a revelação mostra a menina de frente,
  sorrindo, com aquele corte.
- **CA-107.** Dados corte e tinta nas duas vistas, quando a menina senta de novo, então ela está de frente, com o cabelo
  inteiro e sem tinta, e de lado também.
- **CA-108.** Dadas as pinturas de lado que nunca chegam, então o salão abre, não há botão de virar e nada dá erro.
- **CA-109.** Dada a lista `views`, então cada pintura dela existe em WebP e PNG e está na lista de arquivos do jogo; a
  vista não é oferecida na tela de escolher o cliente; e os arquivos do motor e da tela não citam o nome dela.
- **CA-110.** Dada a menina de lado, sem ferramenta, em celular em pé (320 x 480 e 390 x 844) e deitado (844 x 390),
  então a cabeça inteira está na tela, a pintura não acaba no ar acima dos botões, e o botão de virar não cobre o rosto.
- **CA-111.** Dado um toque em virar com corte e tinta para levar, então o trabalho do programa leva até 250 ms; com o
  processador 4 vezes mais lento, até 1 s.
- **CA-112.** Dada a menina de lado com o cabelo inteiro, então na tela a pele do rosto, da orelha e do pescoço é a da
  pintura do corpo (nenhum ponto de cabelo por cima dela) e atrás da orelha o cabelo é inteiro, sem buraco.

- **CA-113.** Dado um corte de máquina inclinado feito de frente, que derruba as mechas de fora sem cortá-las, com o
  dedo rápido e com o dedo devagar, quando se vira, então de lado não há cabelo pendurado abaixo do que sobrou de frente.
- **CA-114.** Dados corte e tinta feitos só de lado, quando se sai para a escolha estando de lado e a menina senta de
  novo, então de frente e de lado o cabelo está inteiro, sem tinta, e o desfazer está desligado.
- **CA-115.** Dada a mesma pincelada inclinada de tinta, uma feita de lado e outra feita de frente e vista de lado, então
  a borda da que veio não tem mais degraus que a da feita de lado (até 0,08 ponto por linha a mais). Dada tinta feita de
  lado, quando se pinta de frente só a metade que o lado não mostra, então a tinta de lado é a mesma, célula por célula
  contada; e quando se pinta de frente um pedaço da metade que o lado mostra, a tinta de lado longe dali continua.
- **CA-116.** Dadas as pinturas de lado a caminho, então não há botão de virar, um toque nele não vira a cabeça e nada
  dá erro; quando chegam, o botão aparece e vira.

## 7. Fora desta versão

Trança de lado. Cara de susto, sorriso e piscar de lado (de lado ela fica calma). O outro lado, as costas e de cima.
O menino de lado. Cabelo bagunçado de lado. A revelação de vários ângulos com a musiquinha. A câmera que chega perto.

## 8. Histórico

- 30/Dez/2026: ficha escrita. As pinturas foram recortadas para o palco por programa
  (`frentes/passagens/materiais/estudio-lado/side.py`) e conferidas de perto antes da ficha: o cabelo comprido por cima
  da cabeça de cabelo curtinho fica igual à pintura aprovada pelo dono.
- 30/Dez/2026, antes do código: a pintura de lado acabava na altura do braço, e no celular em pé a ponta do cabelo
  ficaria atrás dos botões. O corpo foi estendido até a cintura (uma pintura a mais, emendada por programa:
  `longer.py`, na mesma pasta) e a menina de lado ficou um terço maior, para o corpo ir até embaixo do palco como o de
  frente. Mudaram os números da seção 3 e os lugares medidos nos testes.
- 30/Dez/2026, na bateria: um teste antigo mudou com a RN-43. O CA-10 da quarta fatia (`estudio-agua.test.js`) lista os
  botões da gaveta; com o cabelo penteado a menina agora tem também o de virar, e o teste espera por ele (as pinturas de
  lado chegam depois do salão). As outras conferências dele (inteiro na tela, tamanho, sem cobrir o rosto nem outro
  botão, nos celulares menores) passam a valer para o botão novo.
- 30/Dez/2026, na bateria: com o botão novo, a gaveta do cabelo penteado passava a ter três fileiras no celular de 320
  pontos (CA-19 da oitava fatia) e duas no celular deitado de 568 por 320, tampando o queixo (CA-20 da segunda fatia). O
  botão de virar passou a ficar junto das ferramentas, nas fileiras delas, e no celular deitado pequeno os botões têm 50
  pontos (eram 52) com 2 de folga de cada lado. Os testes que listam os botões da gaveta do cabelo penteado da menina
  (`estudio-tranca.test.js`: CA-19, CA-6, CA-7 e CA-15) esperam o botão novo depois das ferramentas.
- 30/Dez/2026, revisão independente (uma rodada): "não pode publicar", 5 achados reproduzidos (1 alto, 2 médios, 2
  baixos), no limite do método. Cada um ganhou teste vermelho antes do conserto: o corte inclinado de frente deixava uma
  tira de cabelo de lado (RN-47, CA-113); quem saía estando de lado deixava o corte para a cliente seguinte (RN-52,
  CA-114); a tinta chegava em degraus e a tinta feita de lado era refeita por causa da outra metade (RN-48, CA-115); o
  botão aparecia antes de as pinturas de lado chegarem (RN-53, CA-116); e faltavam testes do borrifador e do secador
  de lado, da água do lado para a frente e da altura certa do corte que chega (CA-104, CA-99 e CA-100, mais apertados).
- 30/Dez/2026, consertos da revisão: o que passa de uma vista para a outra é onde cada mecha acaba na tela (o corte
  dela ou o corte puxado das mechas ao lado), lido de novo linha por linha na altura que corresponde; a tinta passa
  célula por célula, só onde mudou, com a borda lisa; a vista que esteve na cadeira fica inteira quando alguém senta; o
  botão espera a vista estar montada. 29 erros plantados, um de cada vez numa cópia, são pegos pelos testes (um deles
  só pelos testes da gaveta de outras fatias); um trecho que nenhum teste conseguia provar foi tirado.

