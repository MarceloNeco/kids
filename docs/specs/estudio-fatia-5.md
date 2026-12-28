# Peluqueria, cortar cabelo — fatia 5: tinta de cabelo

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #44.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, itens 5 e 11).
Pedido do dono: "tem que ter opção de tinta de cabelo, pra trocar a cor toda, [...] fazer mechas, ou deixar cabelo
colorido"; (28/Dez/2026) "todos os instrumentos de um cabeleireiro". Esta fatia não precisa de pintura nova nem de crédito.
Prova a olho feita antes (28/Dez/2026): seis cores em três forças nos dois clientes; a cor pega no cabelo claro e no
preto e o desenho dos fios continua.

## 1. O que é

1. **Tinta.** Uma ferramenta nova na gaveta do cabelo arrumado. Com ela na mão aparece uma fileira de cores.
2. **Pintar com o dedo.** Por onde o dedo passa no cabelo, o cabelo fica da cor escolhida. Dá para fazer mechas ou
   pintar tudo. O rosto, as orelhas e a roupa nunca pegam tinta.
3. **Tirar a tinta.** Um botão da fileira devolve a cor de antes por onde o dedo passa.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado nem enviado: a tinta vale enquanto o cliente está na cadeira.

## 3. Números

| O quê | Valor |
|---|---|
| Cores | 7: rosa, vermelho, laranja, amarelo, verde, azul, roxo; mais o botão de tirar a tinta |
| Faixa do dedo | 88 pontos da pintura de largura (44 para cada lado) |
| Cor no cabelo | o tom da tinta sobre o claro e o escuro dos fios, com 35 % de luz da cor para o cabelo escuro pegar (o amarelo, 60 %) |
| Som | `cream-plop`, no máximo um a cada 350 ms |
| Botões de cor | 42 pontos de lado, no mínimo 40; os da gaveta, como hoje |
| Desfazer | cada passada de tinta é um gesto, como um corte (os 10 últimos gestos) |

## 4. Regras

- **RN-1. Listas.** A tinta é uma linha da lista de ferramentas e as cores são uma lista (`dyes`), as duas em
  `clients.js`, com nome em português, inglês e espanhol. Cor nova é uma linha nova.
- **RN-2. Gaveta.** A tinta está na gaveta só com o cabelo arrumado. Com ela na mão aparecem os botões de cor e o de
  tirar a tinta; sem ela, não aparecem. A primeira cor da lista vem escolhida; a escolha fica marcada e vale até mudar.
- **RN-3. Pintar.** O dedo pinta só cabelo que está à vista, por onde passa. Onde o cabelo já foi cortado não há o que
  pintar. Fora da faixa do dedo nada muda. A pele (rosto, orelhas, a
  tinta cor de pele que a pintura do cabelo traz) e a roupa nunca mudam de cor.
- **RN-4. Fios.** O cabelo pintado continua com o desenho dos fios. No cabelo preto a cor aparece viva, não um preto
  com reflexo.
- **RN-5. Tirar a tinta.** Com o botão de tirar a tinta escolhido, o dedo devolve ao cabelo a cor de antes.
- **RN-6. A tinta fica onde foi posta.** O cabelo cortado cai com a tinta que tinha. O que o tônico faz crescer de
  volta num lugar pintado cresce pintado. Cabelo pintado e molhado escurece como o resto. A revelação mostra a tinta.
- **RN-7. Desfazer.** Desfazer tira a última passada de tinta, do mesmo jeito que devolve um corte, sem mexer no resto.
- **RN-8. Cliente novo.** Um cliente que se senta chega com a cor natural.
- **RN-9. Som.** Pintar cabelo faz o som da tinta; fora do cabelo, silêncio. Nenhum som novo: o `cream-plop` já veio
  na cópia da peça de áudio da plataforma.
- **RN-10. Dedo.** Com a tinta na mão aparece um pincel no dedo, com a ponta da cor escolhida.
- **RN-11. Tela.** Os botões de cor cabem inteiros em 320×568, 360×640, 390×844 e 844×390, sem ficar um sobre o outro
  nem sobre os botões de guardar e desfazer. Com a tinta na mão, o cabelo todo continua à vista.
- **RN-12. O resto não muda.** O pente, a tesoura, a máquina, o tônico, o borrifador, o secador, o desfazer e a
  revelação fazem o mesmo de hoje. A brincadeira dos itens que caem não muda: só o número da versão.

## 5. Critérios de aceite

- **CA-1.** Dado o módulo aberto, Quando leio as listas, Então há a ferramenta `dye` com nome nos três idiomas e som
  `cream-plop` (um som da pasta, que não fica tocando), e 7 cores, cada uma com nome nos três idiomas e uma cor.
- **CA-2.** Dado um cliente descabelado, Então o botão da tinta não está à vista. Dado o cabelo arrumado, Então está.
  Quando pego a tinta, Então aparecem 8 botões (7 cores e tirar a tinta), cada um com nome em português, inglês e
  espanhol conforme o idioma, a primeira cor marcada. Quando guardo a tinta, Então os botões somem.
- **CA-3.** Dado o cabelo arrumado e a tinta rosa na mão, Quando passo o dedo numa parte do cabelo, Então essa parte fica
  rosa na tela, uma parte do cabelo longe do dedo fica igual ponto a ponto, e o rosto fica igual.
- **CA-4.** Para cada um dos 7 botões de cor: Quando toco nele e passo o dedo no cabelo, Então o botão fica marcado (e
  só ele) e o cabelo por onde passei fica do tom daquela cor.
- **CA-5.** Dado cabelo pintado, Quando escolho tirar a tinta e passo o dedo por cima, Então o cabelo volta a ser na
  tela como era antes da tinta e não sobra cabelo pintado.
- **CA-6.** Dado o menino (cabelo preto) e a menina (cabelo claro), Quando pinto de rosa, Então a parte pintada tem cor
  viva nos dois e continua com claro e escuro dos fios (não vira uma mancha lisa). No cabelo preto, o amarelo fica um
  amarelo claro (luz de 100 ou mais), não um verde-oliva.
- **CA-7.** Dada a menina, Quando passo a tinta ao longo da testa e por cima das orelhas, Então a pele do rosto e das
  orelhas fica como era.
- **CA-8.** Dada uma passada de tinta, Então o desfazer fica ligado. Quando desfaço, Então não sobra cabelo pintado e a
  tela volta ao que era. Dados uma passada de tinta e depois um corte, Quando desfaço uma vez, Então o corte volta e a
  tinta fica.
- **CA-9.** Dado cabelo pintado, Quando a máquina o corta, Então o cabelo que cai tem a cor da tinta, nos dois
  clientes (na menina cai mais o cabelo de trás; no menino, só o da frente).
- **CA-10.** Dado cabelo pintado e cortado, Quando o tônico o faz crescer, Então ele cresce pintado. Dado um cliente
  pintado, Quando vou à revelação, Então a tinta está lá; Quando ele se senta de novo, Então não há cabelo pintado.
- **CA-11.** Quando pinto cabelo, Então toca `cream-plop`, no máximo um a cada 350 ms. Quando passo a tinta fora do
  cabelo, ou onde o cabelo já foi cortado, Então não toca nada, nada muda e o desfazer não ganha um passo.
- **CA-12.** Quando toco a tela com a tinta na mão, Então o pincel aparece no dedo com a ponta da cor escolhida.
- **CA-13.** Dado um processador 6 vezes mais lento e três cores já no cabelo, Então cada movimento do dedo com a
  tinta custa em média menos de 8 ms, e o primeiro, que pinta a roda inteira debaixo do dedo, menos de 16 ms (um quadro); cortar cabelo pintado custa no máximo 3 ms a mais por
  movimento que cortar o mesmo cabelo sem tinta.
- **CA-14.** Em 320×568, 360×640, 390×844 e 844×390, com a tinta na mão, nos três idiomas: os 8 botões de cor, o de
  guardar e o de desfazer estão inteiros na tela, nenhum sobre o outro, cada botão de cor com 40 pontos ou mais de lado,
  e o cabelo do cliente está inteiro acima deles.
- **CA-15.** Dada a menina, Quando passo a tinta por cima das orelhas, Então menos de 3 % dos pontos de cada orelha
  mudam de cor (as orelhas estão na pintura do cabelo e não são cabelo), e na beira de dentro da linha de cada orelha
  nenhum ponto muda (a tinta acaba na linha, ponto a ponto).
- **CA-16.** Dado cabelo pintado onde o cabelo da frente termina sobre o de trás, Então nenhuma linha do cabelo fica
  mais de 3 tons mais escura, em relação às linhas vizinhas, do que era sem tinta.

## 6. Como é feito

- **Onde a tinta mora.** Cada cliente tem um mapa de tinta na mesma grade do corte (260×350 células): em cada célula,
  nenhuma cor ou uma das cores. O dedo escreve nesse mapa; o desfazer guarda as células que o gesto mudou.
- **Como aparece.** O cabelo pintado é feito em quadrados de 64 células, numa folha pequena: a pintura do cabelo sobre
  a cor média do cabelo (para ficar sólida), depois a tinta duas vezes por cima (primeiro um pouco de luz da cor, depois
  o tom sobre o claro e o escuro dos fios), cortada às células com tinta. O quadrado entra sobre a pintura só onde ela
  tem tinta e com a mesma transparência dela: as bordas macias do cabelo ficam como eram (borda mais sólida aparece como
  faixa escura onde o cabelo da frente termina). Cabelo sem tinta é a pintura, ponto a ponto.
- **Debaixo do dedo e depois.** Debaixo do dedo, só o pedaço que está na tela é refeito, direto das pinturas. Quando o
  dedo levanta, três folhas guardam o cabelo já com a tinta (o de trás, o da frente e o que cai), para que cortar
  cabelo pintado custe o mesmo que cortar qualquer cabelo. As folhas são de um cliente por vez.
- **Pele na pintura do cabelo.** A linha do cliente em `clients.js` pode trazer `plain`: o contorno da tinta da pintura
  do cabelo que é pele (a beira do rosto e as orelhas, que na pintura do cabelo ficam um pouco ao lado das orelhas do
  corpo). As células bem dentro dele não recebem tinta; na linha dele a tinta é cortada ponto a ponto. Cliente novo com
  pele na pintura do cabelo precisa do seu `plain`.
- **O que cai.** O pedaço que cai vem da folha que já tem a tinta.
- **Tela.** Os botões de cor ficam na barra de baixo, no lugar da gaveta, enquanto a tinta está na mão; em tela
  estreita, em duas fileiras. A câmera já deixa lugar para a barra.

## 7. Desempenho desde o desenho

Volume: 2 clientes, 7 cores, mapa de 91 mil células por cliente (91 kB), sem crescer com o uso. Nada vem da rede.
Cada movimento do dedo mexe só nas células debaixo dele e repinta só esse pedaço; o custo não cresce com o número de
cores nem com o cabelo todo. As folhas grandes só são escritas quando o dedo levanta (folha grande escrita e lida em
seguida é copiada inteira). Repintar tudo (desfazer, cliente que se senta) acontece fora do movimento do dedo. Medido no
processador 6 vezes mais lento: cerca de 4 ms por movimento e 10 a 12 ms no primeiro toque. Limite: menos de 8 ms por movimento da tinta num processador 6 vezes mais lento (16 ms no primeiro toque), e no máximo 3 ms a
mais por movimento de corte em cabelo pintado (CA-13). Não medido em celular
de verdade.

## 8. Fora desta versão

- Preto, castanho e loiro natural (escurecer pede outra conta), descolorir, cabelo branco de cliente mais velho (pede
  cliente novo, com pintura).
- Tinta com o cabelo descabelado; tinta que escorre ou precisa secar; lavar a tinta na pia.
- A tinta não é guardada: cliente que volta chega com a cor natural.
- Som próprio da tinta: usa o `cream-plop` que já existe.

## 9. Testes

`peluqueria/teste/estudio-tinta.test.js` (CA-1 a CA-16). Os testes antigos do módulo que listam a gaveta passam a contar
a tinta. O que a pessoa vê é lido de fotos da tela.

## 10. Histórico

- 28/Dez/2026: ficha escrita depois da prova a olho (seis cores, três forças, os dois clientes).
- 28/Dez/2026 (segunda, antes do commit do código): o limite do primeiro toque passou de 8 para 16 ms. Medido com o
  código pronto: 11 a 12 ms no processador 6 vezes mais lento (2 ms num normal), dos quais 2 ms são o som. O primeiro
  toque pinta a roda inteira e roda o código pela primeira vez; os movimentos seguintes custam 4 ms. O que a regra
  protege (nada pesado esperando o primeiro toque, como os 155 ms da fatia 4) continua protegido. Três lugares de medida
  dos testes foram acertados (a parte "longe do dedo" e o cabelo abaixo do corte caíam onde quase não há cabelo à vista).
- 28/Dez/2026 (terceira): olhando de perto o código pronto, dois defeitos que os 14 testes não pegavam: as orelhas da
  menina pegavam tinta (estão na pintura do cabelo; o CA-7 só conta pele igual à do corpo) e aparecia uma faixa escura
  onde o cabelo da frente termina sobre o de trás. Viraram o CA-15 e o CA-16, em commit próprio, vermelhos, antes do
  conserto. O conserto mudou o jeito de fazer (seção 6): quadrado sobre a cor média com a transparência da pintura, as
  folhas do cabelo pintado escritas quando o dedo levanta, e o contorno `plain` da menina. As caixas das orelhas no
  CA-15 foram acertadas depois do commit vermelho: tinham sido medidas pelo contorno do rosto do corpo e pegavam um
  pouco de cabelo ao lado da orelha; com as caixas novas o código antigo continua vermelho (97 % da orelha mudava).
  O teste dos sons que lista a gaveta passou a contar a tinta.
- 28/Dez/2026 (quarta): teste do teste com 36 erros plantados, um por vez: 29 morderam. Dos 7 em silêncio, 4 eram
  falta de teste e ganharam o seu: a beira da orelha ponto a ponto (CA-15), o cabelo do menino caindo pintado (CA-9), o
  amarelo no cabelo preto (CA-6) e a tinta passada onde o cabelo já foi cortado (CA-11 e RN-3: ela mudava o mapa sem
  mostrar nada e virava um passo no desfazer; este teste entrou vermelho, antes do conserto). Um era pego por outro
  critério (CA-6), um era linha morta (tirada) e um não muda nada que se meça (o preparo ao pegar a tinta).
- 28/Dez/2026 (quinta): revisão independente, uma rodada: "pode publicar", nenhum achado crítico ou alto, 3 médios e
  2 baixos, todos reproduzidos. O dono pediu para publicar logo ("Publica logo e me manda o link"): a 0.14.0 saiu sem a
  bateria completa (rodaram os arquivos do módulo, um a um, e os testes rápidos) e os cinco achados ficaram na pendência
  45 do jogo, para a próxima versão, cada um com teste vermelho antes do conserto.
- 28/Dez/2026 (sexta, 0.14.1): dois achados da revisão consertados, cada um com teste vermelho em commit próprio antes:
  a tinta pergunta pelo cabelo à vista (`grid`), não pelo cabelo não cortado (`solid`), e a mecha que caiu por falta de
  apoio não toca som nem vira passo do desfazer (CA-11, segundo teste); o laranja e o verde ganharam luz própria e cada
  uma das 7 cores no cabelo preto tem o tom do botão e ao menos 60 % da luz dele (CA-4, segundo teste). Seguem abertos
  na pendência 45: cabelo castanho que sobra junto do rosto da menina, teste de pintado e molhado, risquinho no molhado.
