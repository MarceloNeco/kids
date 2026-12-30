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
  não muda nada: a mesma passada, devagar ou depressa, tira a mesma bagunça.
- **RN-70. Tem nó.** Cada vez que um cliente senta bagunçado, parte da bagunça (cerca de 30 %) é nó, em manchas
  sorteadas na hora, e pede três passadas. O resto pede duas. Não há aviso de onde está o nó: a criança vê que ali ainda
  está bagunçado e passa de novo.
- **RN-71. O que conta como penteado.** Um lugar conta como penteado quando sobra menos de um quarto da bagunça dele.
  É essa conta que vale para os 80 % (RN-5 da fatia 2) e para o fio que se segura num lugar penteado ir embora inteiro
  (RN-18 da fatia 2). As duas regras continuam como eram.
- **RN-72. O som acompanha o trabalho.** O som de pentear toca enquanto o pente está tirando bagunça, mesmo que nenhum
  lugar tenha ficado pronto ainda; com o pente parado, ou passando onde já está penteado, não toca.
- **RN-73. O que não muda.** O pente não corta, nada cai, pentear não entra no desfazer; o cabelo molhado continua
  mais fácil (o pente pega uma faixa uma vez e meia mais larga); o pente por cima de tranças desfaz como antes; a
  mãozinha, a câmera e a gaveta são as mesmas. O botão de teste que arruma tudo de uma vez continua.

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
  desceu por causa dele, e o fio que se segura nele continua inteiro.
- **CA-152 (RN-72).** Dado o som ligado, quando o pente faz a primeira passada num lugar que pede duas, então o som de
  pentear toca; quando o dedo encosta sem mover, não toca.
- **CA-153 (RN-73).** Dado o cabelo molhado da metade para cima, quando o pente passa, então a faixa que perde bagunça
  é mais larga que a do cabelo seco, na mesma passada.
- **CA-154 (RN-70).** Os números do pente (`asks`, `knots`, `knotted`) estão na linha do pente em `clients.js`, e o
  motor não tem esses números escritos.

Tempo: o CA-15 da fatia 2 (até 8 ms por movimento) continua valendo e não muda.

## 6. Critérios antigos que mudam

- Fatia 2, CA-5 ("uma passada do pente arruma ali"): passa a fazer duas passadas no lugar antes de exigir que a
  bagunça sumiu dali.
- Fatia 2, CA-7, CA-24, CA-26 a CA-31 e os ajudantes que penteiam o cabelo inteiro nos testes (`combAll` em
  `estudio-pente`, `estudio-agua`, `estudio-sons`): a varredura passa a ser repetida até o cabelo arrumar; o que cada
  teste exige no fim não muda. Cada um que mudar fica anotado no histórico.

## 7. Fora desta versão

Mostrar onde está o nó; o pente travar no nó; cabelo molhado pedir menos passadas; pentear na direção do fio valer mais;
escova; o pente que risca o partido. O som de pentear é o mesmo de antes (um som próprio de desembaraçar é do SonarONE).

## 8. Notas técnicas

- O motor guarda, para cada casa da bagunça, quantas passadas ela pede (`c.asked`) e quanto já levou (`c.passed`); o
  que se vê da bagunça numa casa é 1 menos uma coisa dividida pela outra.
- Cada passo do pente soma, em cada casa embaixo dele, o tamanho do passo dividido por 112, vezes o peso da casa (1 no
  meio, caindo até 0 na beirada macia). Um toque sem movimento é um passo de tamanho zero.
- Os nós são manchas de uma conta de ondas com fases sorteadas quando o cliente senta; o corte é escolhido para dar a
  parte pedida da bagunça.

## Histórico

- 30/Dez/2026: primeira versão, com o pedido do dono.
- 30/Dez/2026 (segunda): depois do código, antes da revisão. CA-150 diz a distância entre as linhas da varredura (60 a
  70 pontos): com 50, as linhas do menino quase passam duas vezes em cada lugar e uma varredura só já penteava dois
  terços. A regra não mudou. Os testes acham o lugar de cada passada na hora (os nós são sorteados) e ficam dentro do
  que a câmera mostra com o pente na mão.
