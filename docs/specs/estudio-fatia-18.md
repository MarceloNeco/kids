# Peluqueria, cortar cabelo — fatia 18: o pente pede mais de uma passada

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #60.
De onde vem: o dono, em 30/Dez/2026: "quando você está penteando o cabelo, estava muito fácil. Você simplesmente passa
onde o cabelo está se penteando, ele penteia na hora. Às vezes tem que passar várias vezes, assim, né? Como se fosse um
movimento natural do penteado. Você não simplesmente passa e o cabelo tá limpo".
Fichas de que esta depende: `estudio-fatia-2.md` (o cliente chega bagunçado e o pente arruma; RN-4, RN-5, RN-18) e
`estudio-fatia-4.md` (cabelo molhado é mais fácil de pentear).

## 1. O que é

O pente deixa de arrumar na hora. O cabelo vai desembaraçando aos poucos enquanto o pente passa por cima: uma passada
tira parte da bagunça, a seguinte tira mais. A maior parte do cabelo pede duas passadas; onde há nó, três. Ficar com o
pente parado não arruma nada: é o movimento que penteia.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado. Na TV o módulo não aparece (como
antes).

## 3. Números

| O quê | Valor |
|---|---|
| Passadas que a maior parte do cabelo pede | 2 (`asks` na linha do pente, em `clients.js`) |
| Passadas que um nó pede | 3 (`knots`) |
| Parte da bagunça que é nó | cerca de 30 % (`knotted: 0.3`); entre 15 % e 45 % em cada cliente que senta |
| Uma passada | o pente atravessar o lugar pelo meio: 112 pontos de caminho do pente por cima do lugar (a largura do pente, 140, menos a beirada macia, 28). Quem fica na beirada do pente recebe menos |
| Um lugar conta como penteado | quando sobra menos de um quarto da bagunça dele |
| O resto se arruma sozinho | com 80 % da bagunça penteada (como antes) |
| Trabalho de cada movimento do pente | até 8 ms em média (como antes) |

Pinturas novas: nenhuma. Crédito de pintura: nenhum. Som novo: nenhum.

## 4. Regras

- **RN-68. O pente arruma aos poucos.** Enquanto o pente passa por cima de um lugar, a bagunça dali vai sumindo na
  medida do caminho que o pente faz por cima dele. Com uma passada pelo meio, um lugar que pede duas fica com metade da
  bagunça; com a segunda, fica penteado. Muda a RN-4 da fatia 2 (o pente arrumava na hora).
- **RN-69. É o movimento que penteia.** Encostar o pente sem mover não muda nada, e ficar com ele parado depois de uma
  passada também não. Ir e voltar por cima do mesmo lugar, sem levantar o dedo, conta cada ida e cada volta. A pressa
  não muda nada: a mesma passada, devagar ou depressa, tira a mesma bagunça. Um dedo parado que treme não é movimento:
  o caminho só conta quando o pente sai mais de 12 pontos de onde estava.
- **RN-70. Tem nó.** Cada vez que um cliente senta bagunçado, parte da bagunça (cerca de 30 %) é nó, em manchas
  sorteadas na hora, e pede três passadas. O resto pede duas. Não há aviso de onde está o nó: a criança vê que ali ainda
  está bagunçado e passa de novo.
- **RN-71. O que conta como penteado.** Um lugar conta como penteado quando sobra menos de um quarto da bagunça dele.
  É essa conta que vale para os 80 % (RN-5 da fatia 2), que continua como era.
- **RN-72. O som acompanha o trabalho.** O som de pentear toca enquanto o pente está tirando bagunça, mesmo que nenhum
  lugar tenha ficado pronto ainda; com o pente parado, ou passando onde já está penteado, não toca, nem ao lado do cabelo, onde não há
  bagunça que se veja.
- **RN-73. O que não muda.** O pente não corta, nada cai, pentear não entra no desfazer; o cabelo molhado continua
  mais fácil (o pente pega uma faixa uma vez e meia mais larga); o pente por cima de tranças desfaz como antes; a
  câmera e a gaveta são as mesmas. O botão de teste que arruma tudo de uma vez continua.
- **RN-74. O fio acompanha o cabelo de onde ele pende.** Um fio da bagunça nunca aparece mais do que a bagunça em que
  ele se segura no caminho até a cabeça: quando o pente arruma esse lugar aos poucos, o fio vai sumindo junto, e some
  quando o lugar fica penteado. Nenhum fio fica solto no ar e nenhum some de uma vez. O que vai embora assim conta
  como penteado. Muda a RN-18 da fatia 2 (o fio esperava o lugar ficar penteado e sumia inteiro em 0,22 s): com o
  cabelo meio penteado, isso deixava fios fortes presos a uma bagunça quase invisível. Um fio que ficou mais fraco
  desse jeito responde ao pente como qualquer lugar: a passada por cima dele tira dele a parte que lhe cabe.
- **RN-75. A mãozinha sai depois de uma passada de verdade.** A mãozinha do pente fica na tela até o pente ter andado
  por cima da bagunça o tamanho de uma passada (112 pontos), somando os gestos. Só conta o caminho em que o meio do
  pente está em cima de bagunça; roçar a beirada do cabelo não conta. Um toque, ou um movimento curtinho, não ensina
  nada. Muda a RN-3 da fatia 2 (saía no primeiro toque que mexia no cabelo).

## 5. Critérios de aceite

- **CA-143 (RN-69).** Dado um cliente bagunçado e o pente na mão, quando o dedo encosta no cabelo e levanta sem mover,
  então a bagunça é a mesma, ponto por ponto.
- **CA-144 (RN-68).** Dado um lugar que pede duas passadas, quando o pente passa uma vez pelo meio dele, então sobra
  ali cerca de metade da bagunça (entre 35 % e 65 %) e o lugar ainda é bagunça; quando passa a segunda vez, então não
  sobra bagunça ali (menos de 8 %).
- **CA-145 (RN-70).** Dado um lugar que é nó, quando o pente passa uma, duas e três vezes pelo meio dele, então sobram
  cerca de dois terços (entre 52 % e 80 %), cerca de um terço (entre 20 % e 47 %) e nada (menos de 8 %).
- **CA-146 (RN-69).** Dado um lugar que pede duas passadas, quando o pente vai e volta por cima dele num gesto só, sem
  levantar o dedo, então o lugar fica penteado.
- **CA-147 (RN-69).** Dado um lugar que levou uma passada, quando o dedo desce ali de novo e fica parado, recebendo
  avisos de movimento sem sair do lugar, então a bagunça dali não muda.
- **CA-148 (RN-69).** Dada a mesma passada feita em 3 pedaços e em 30 pedaços, então a bagunça que sobra no meio dela é
  a mesma, com folga de 4 pontos percentuais.
- **CA-149 (RN-70).** Dado um cliente que acabou de sentar bagunçado, então entre 15 % e 45 % da bagunça pede três
  passadas e o resto pede duas, e nenhum lugar pede outra quantidade; a menina e o menino. Quando o mesmo cliente senta
  de novo, então os nós estão em outros lugares.
- **CA-150 (RN-68, RN-71).** Dada uma varredura de linhas de um lado ao outro por todo o cabelo, com 60 a 70 pontos
  entre as linhas (menos que a largura do pente, como a que antes arrumava o cabelo inteiro de uma vez), quando ela é
  feita uma vez, então o cliente continua bagunçado e com mais da metade da bagunça por pentear; quando é repetida,
  então o cabelo fica arrumado em no máximo três varreduras e nenhuma bagunça fica na tela; a menina e o menino.
- **CA-151 (RN-71).** Dado um lugar com metade da bagunça (uma passada de duas), então a conta do que falta pentear não
  desceu por causa dele, e os fios que se seguram nele aparecem menos que antes, sem ter sumido (entre 25 % e 80 % da
  tinta deles continua na tela).
- **CA-152 (RN-72).** Dado o som ligado, quando o pente faz a primeira passada num lugar que pede duas, então o som de
  pentear toca; quando o dedo encosta sem mover, não toca.
- **CA-153 (RN-73).** Dado o cabelo molhado da metade para cima, quando o pente passa, então a faixa que perde bagunça
  é mais larga que a do cabelo seco, na mesma passada.
- **CA-154 (RN-70).** Os números do pente (`asks`, `knots`, `knotted`) estão na linha do pente em `clients.js`, e o
  motor não tem esses números escritos: com 4, 5 e metade na linha, metade da bagunça pede 5 passadas, o resto pede 4,
  e uma passada num nó deixa cerca de quatro quintos da bagunça.

- **CA-155 (RN-74).** Dadas passadas simples sorteadas pelo cabelo, uma a quatro de cada vez, em várias rodadas, com a
  menina e com o menino, então nenhum pedaço de bagunça bem visível fica sem tinta que o ligue ao cabelo (a mesma
  medida do CA-29 da fatia 2, que penteava cada lugar até arrumar).
- **CA-156 (RN-75).** Dado o pente na mão e a mãozinha na tela, quando o pente anda 40 pontos por cima da bagunça,
  então a mãozinha continua; quando anda mais 120, então ela sai, com o dedo ainda na tela.

- **CA-157 (RN-74).** Dada a passada que a mãozinha ensina, no alto da cabeça, que deixa os fios de cima mais fracos,
  quando o pente passa uma vez por cima desses fios, então eles perdem pelo menos mais 20 pontos percentuais da tinta
  que tinham ao chegar.
- **CA-158 (RN-69).** Dado um lugar que levou uma passada, quando o dedo desce ali e treme no lugar (120 movimentos de
  2 pontos da tela, indo e voltando), então a bagunça dali e a do cabelo todo não mudam.
- **CA-159 (RN-75).** Dado o pente descendo 130 pontos pelo rosto, só com a beirada macia roçando a mecha ao lado, então
  a mãozinha continua na tela.
- **CA-160 (RN-72).** Dado um pedaço do cabelo já penteado até o fim, com o resto ainda bagunçado, quando o pente passa
  de novo no meio desse pedaço, então o som de pentear não toca.
- **CA-161 (RN-71).** Dado um lugar penteado até o fim, quando o cliente senta de novo, então o lugar volta todo
  bagunçado e uma passada deixa de novo metade da bagunça, ou dois terços num nó (as passadas de antes não contam).

Tempo: o CA-15 da fatia 2 (até 8 ms por movimento) continua valendo e não muda.

## 6. Critérios antigos que mudam

- Fatia 2, CA-5 ("uma passada do pente arruma ali"): passa a fazer duas passadas no lugar antes de exigir que a
  bagunça sumiu dali.
- Fatia 2, CA-7, CA-24, CA-26 a CA-31 e os ajudantes que penteiam o cabelo inteiro nos testes (`combAll` em
  `estudio-pente`, `estudio-agua`, `estudio-sons`): a varredura passa a ser repetida até o cabelo arrumar; o que cada
  teste exige no fim não muda. Cada um que mudar fica anotado no histórico.
- Fatia 2, CA-6 e CA-19 (a mãozinha): o gesto que tira a mãozinha passa a ser uma passada inteira (RN-75).
- Fatia 2, CA-27 (os fios acima do pente vão junto): o limite do que sobra acima passa de 1 % para 10 %, porque a
  beirada macia do caminho do pente fica meio penteada e os fios dali ficam fracos em vez de sumir (RN-74).
- Fatia 2, CA-26 e CA-29 (o pedaço solto), desde 30/Dez/2026: a medida conta como ligação também a tinta da
  pintura que o pente ainda não tirou, porque o fio e o caminho dele enfraquecem juntos (RN-74). A medida e o motivo
  estão na ficha da fatia 2, depois do CA-32.
- Fatia 2, CA-31 (os fios somem em 0,22 s): deixa de existir; no lugar dele valem a RN-74 e os CA-151 e CA-155.
- Fatia 3, CA-5 e CA-8 (o som do pente), fatia 4, CA-6 (a passada no cabelo molhado) e fatia 7, CA-13 (o pente sem a
  pia): o gesto passa a ser o de pentear até arrumar; o que se exige é o mesmo.

## 7. Fora desta versão

Mostrar onde está o nó; o pente travar no nó; cabelo molhado pedir menos passadas; pentear na direção do fio valer mais;
escova; o pente que risca o partido. O som de pentear é o mesmo de antes (um som próprio de desembaraçar é do SonarONE).

## 8. Notas técnicas

- O motor guarda, para cada casa da bagunça, quantas passadas ela pede (`c.asked`) e quanto já levou (`c.passed`); o
  que se vê da bagunça numa casa é 1 menos uma coisa dividida pela outra.
- Cada passo do pente soma, em cada casa embaixo dele, o tamanho do passo dividido por 112, vezes o peso da casa (1 no
  meio, caindo até 0 na beirada macia). Um toque sem movimento é um passo de tamanho zero.
- Cada casa que pende de outra (`c.from`) nunca aparece mais que ela: depois de cada gesto, uma volta pelas casas na
  ordem em que pendem (`pull`). Não há mais animação de sumiço (`EBB`, `wane`).
- O motor soma o caminho do pente que tirou bagunça (`c.swept`); a tela pergunta `combed()` para tirar a mãozinha.
- Os nós são manchas de uma conta de ondas com fases sorteadas quando o cliente senta; o corte é escolhido para dar a
  parte pedida da bagunça.

## Histórico

- 30/Dez/2026: primeira versão, com o pedido do dono.
- 30/Dez/2026 (segunda): depois do código, antes da revisão. CA-150 diz a distância entre as linhas da varredura (60 a
  70 pontos): com 50, as linhas do menino quase passam duas vezes em cada lugar e uma varredura só já penteava dois
  terços. A regra não mudou. Os testes acham o lugar de cada passada na hora (os nós são sorteados) e ficam dentro do
  que a câmera mostra com o pente na mão.
- 30/Dez/2026 (terceira): a bateria inteira mostrou duas coisas que a primeira versão não previa. (1) Com o cabelo
  meio penteado, fios fortes ficavam presos a bagunça quase invisível, soltos no ar para quem olha: nasceu a RN-74 (o
  fio acompanha o lugar de onde pende), que troca a RN-18 da fatia 2; o CA-151 mudou com ela e nasceu o CA-155. (2) A
  mãozinha não saía mais na primeira passada, porque nenhum lugar ficava pronto: nasceu a RN-75 e o CA-156. Testes
  antigos que mudaram: fatia 2, CA-5, CA-6, CA-8, CA-11, CA-16, CA-19, CA-24 a CA-30 (o gesto de pentear vai e volta até
  arrumar; a varredura se repete; CA-27 com o limite novo) e CA-31 (saiu).
- 30/Dez/2026 (quarta): revisão independente, uma rodada: "pode publicar", 5 achados reproduzidos (1 médio, 4 baixos),
  cada um com teste vermelho antes do conserto. (1) Um fio que ficou fraco por causa do lugar de onde pende ignorava o
  pente que passava bem em cima dele (CA-157). (2) Um dedo parado que treme penteava o lugar (CA-158; a RN-69 ganhou a
  folga de 12 pontos). (3) A mãozinha saía com o pente só roçando a beirada do cabelo (CA-159). (4) O leitor que os
  testes usam tinha o 2 e o 3 escritos, o CA-154 não mudava o número dos nós, e "passar onde já está penteado não toca"
  não tinha teste (CA-154 mais forte, CA-160). (5) Documentos atrasados em relação à ficha.
- 30/Dez/2026 (quinta): erros plantados, um de cada vez, numa cópia: 25, dos quais 22 morderam. Um escapou e ganhou teste
  (o cliente que senta de novo guardava as passadas de antes: CA-161). Dois não mudavam nada do jeito que foram plantados
  (outra guarda fazia o mesmo serviço antes); um deles, plantado de outro jeito, morde (o pente que toca em cabelo já
  penteado: CA-160).
