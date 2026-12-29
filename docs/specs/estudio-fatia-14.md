# Peluqueria, cortar cabelo — fatia 14: escolher como é o cliente, ou sortear

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #56. Quadro: página 0, item 22 (e 17).
De onde vem, palavras do dono em 28/Dez/2026: "Tem q perguntar como é o cliente (cabelo cumprido, liso, encaracolado,
pichain, curto, etnia, cor, enrolado, etc) ou aleatório".

## 1. O que é

Na tela de escolher quem vai cortar o cabelo entram duas fileiras de bolinhas: seis rostinhos, um para cada tom de pele,
e quatro mechas, uma para cada cor de cabelo (preto, castanho, loiro, ruivo). Tocou, os dois clientes mudam na hora. O
dado escolhe tudo sozinho: cliente, pele e cabelo. São 6 × 4 × 2 clientes = 48 clientes diferentes, sem pintura nova: as
cores são trocadas pelo aparelho, ponto por ponto.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. A escolha vale até fechar a página; nada é guardado nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Tons de pele | 6 (os da Purpurina Nova Era; o da pintura é o terceiro) |
| Cores de cabelo | 4 |
| Tamanho mínimo de uma bolinha | 40 × 40 px |

## 4. Regras

- **RN-31. Escolher sem ler.** Cada bolinha é uma figura (rostinho, mecha) na cor que ela dá, com nome nos três idiomas
  para leitor de tela; a escolhida fica marcada. Um toque veste os dois cartões. Tocar de novo na cor de cabelo marcada
  devolve a cada cliente o cabelo da pintura.
- **RN-32. O cliente é o mesmo em tudo.** Na cadeira, a pele e o cabelo são os escolhidos: bagunçado, penteado, raspado,
  em trança, caindo, na pia, no susto, no sorriso e no retrato de como chegou. Não sobra a cor antiga em lugar nenhum.
  Roupa, olhos, boca, anéis dourados, toalha e pia não mudam. A forma do cabelo não muda.
- **RN-33. Tirar a tinta** devolve a cor escolhida, não a da pintura.
- **RN-34. O dado** sorteia cliente, pele e cabelo, e as bolinhas mostram o que saiu. A escolha vale para o próximo.
- **RN-35. Cabe.** Cartões, dado e bolinhas cabem inteiros, separados e sem rolar, em pé e deitado, do celular de
  320 px em diante.

## 5. Desempenho desde o desenho

Volume: 2 clientes, 11 pinturas por cliente no máximo; nenhuma pintura nova para baixar. As cores são refeitas só quando
mudam: nos cartões, em figuras menores (676 × 910), a cada toque; na cadeira, uma vez, quando o cliente senta; na pia, uma
vez, quando ela abre. Só o cliente da cadeira guarda as figuras do rosto refeitas. Com as cores da pintura nada é refeito.
Limites no computador do teste: 400 ms por toque numa bolinha, 700 ms para sentar.

## 6. Critérios de aceite

- **CA-70.** Dadas as listas, então há 6 tons de pele e 4 cores de cabelo, cada um com nome nos 3 idiomas, e cada cliente
  diz a cor de cabelo da sua pintura.
- **CA-71.** Dada a tela de escolher, quando toco numa pele e numa cor de cabelo, então os dois cartões ficam com elas e
  só essas bolinhas ficam marcadas; quando toco de novo na de cabelo, cada um volta ao cabelo da pintura.
- **CA-72.** Dados sete tamanhos de tela, então cartões, dado e bolinhas estão inteiros, separados, com pelo menos 40 px,
  fora da barra de cima, sem rolar.
- **CA-73.** Dado cada tom e cada cor, quando o cliente senta, então rosto, cabelo bagunçado e cabelo penteado têm a cor
  escolhida, nos dois clientes, e a quantidade de cabelo é a de sempre.
- **CA-74.** Dada a pele mais escura com cabelo preto, então não há ponto da pele antiga no cliente bagunçado, penteado,
  com susto, sorrindo, raspado ou em trança; e, com a pele mais clara e o cabelo loiro, não há ponto do cabelo preto do
  menino.
- **CA-75.** Dado cabelo loiro, quando corto, então o que cai é loiro; quando pinto e tiro a tinta, então volta a ser loiro.
  Dado o corte ao lado do rosto, então cai só cabelo: nenhum pedaço de orelha, sobrancelha ou olho.
- **CA-76.** Dado cabelo preto na menina, quando faço a trança, então ela é preta e os anéis são dourados.
- **CA-77.** Dada a pia, então pele e cabelo são os escolhidos, seco e molhado, e a toalha, a capa e a pia são as de antes.
  Não sobra pele antiga no pescoço e na testa, nem risco preto em volta do cabelo loiro.
- **CA-78.** Dado o dado, quando sorteio várias vezes, então mudam o cliente, a pele e o cabelo, e as bolinhas dizem o que
  saiu; o cliente seguinte começa com a mesma escolha.
- **CA-79.** Dado um cliente de outra cor, quando depois escolho as cores da pintura, então ele volta igual, ponto por
  ponto.
- **CA-80.** Os limites de tempo do item 5.
- **CA-81.** Dada qualquer combinação de cores, então o cabelo raspado termina macio na testa e nas têmporas, como na
  pintura: a passagem da pele para o cabelo tem pelo menos 5 pontos na menina e 2 no menino (na pintura dele são 4).
- **CA-82.** Dada a pele mais escura, cabelo ruivo e tinta azul, quando faço a trança inteira, então não há fio ruivo em
  volta do rosto.
- **CA-83.** Dado um aparelho quatro vezes mais lento, então o cliente de outra cor senta em menos de 1,4 s, também pelo
  dado; e o sorriso ou a trança pedidos na mesma hora já saem nas cores escolhidas.

## 7. Fora desta versão

Outros tipos e comprimentos de cabelo como cliente (cacheado, curto, menina de cabelo crespo): pedem pinturas novas.
Cabelo grisalho (os clientes são crianças). Guardar a escolha no aparelho. Sobrancelha da cor do cabelo.

## 8. Histórico

- 29/Dez/2026: ficha escrita depois de provas em rascunho com oito combinações por cliente, olhadas de perto.
- 29/Dez/2026, mais tarde: o teste do que cai mostrou um defeito que já estava no ar: com o cabelo cortado ao lado do
  rosto caíam a orelha, a sobrancelha e um pedaço do olho. Consertado aqui (CA-75). E com quatro clientes os cartões
  diminuem no celular deitado bem baixo (CA-21 da segunda fatia, que as bolinhas tinham apertado).
- 29/Dez/2026, revisão independente: nada grave; cinco falhas médias ou baixas reproduzidas. Consertadas: costeleta e
  testa do menino loiro em faixa dura; linha do cabelo raspado da menina em recorte duro; fio ruivo em volta do rosto com
  tinta e trança (causa das três: na borda, a conta misturava duas vezes e sobrava cor antiga); demora para sentar em
  aparelho lento (o que ninguém vê ainda é pintado depois que o cliente senta; os cartões, só quando voltam à tela).
  Em parte: o menino de pele mais clara ainda fica um pouco pálido. A conferir num iPhone de verdade: a memória (as folhas
  que não servem mais agora são devolvidas na hora).
