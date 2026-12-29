# Peluqueria, cortar cabelo — fatia 10: a trança cresce da raiz até o dedo

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #52.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 11, item 20).
Pedido do dono (28/Dez/2026, noite), depois de ver a trança da 0.17.0: "Com ele pronto tá bem legal, com ele fazendo
parece que tá se transformando, uma metamorfose, ficou estranho." E, com um vídeo de exemplo de 10 s: "esse vídeo pode
servir de inspiração para saber como é que é a construção das trancinhas." O vídeo (guardado fora deste repositório,
em `frentes/passagens/materiais/estudio-tranca/video-do-dono/`) mostra a trança nascendo na raiz, junto da testa, e
crescendo gomo a gomo, enquanto o cabelo solto do resto continua solto ao lado.

Esta ficha muda só o jeito de **fazer** a trança da fatia 8 (`estudio-fatia-8.md`): troca a RN-2 e a linha "Dedo com
a trança" dos números dela. A trança pronta, o pente, a gaveta, a mãozinha, o som e o resto continuam como lá.

## 1. O que é

Com a trança na mão, a criança põe o dedo no cabelo. A trança não aparece mais num redondo embaixo do dedo: ela
nasce na raiz, junto da testa, e cresce pelo cabelo até onde o dedo está, como uma mecha. Se o dedo anda, a mecha
cresce atrás dele. O cabelo solto continua na tela, por baixo e ao lado da trança, até a trança ficar completa.
Com boa parte feita, o resto cresce sozinho, também da raiz para as pontas, e o cabelo solto sai junto.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Raiz | uma linha de pontos na linha do cliente (`roots` em `clients.js`): a testa da menina, de uma têmpora à outra, 13 pontos |
| Caminho | do dedo até a raiz, o caminho mais curto por dentro do cabelo (calculado uma vez por cliente) |
| Mecha | a trança aparece até 34 pontos para cada lado do caminho, com beirada macia de 16 |
| Crescimento | 900 pontos por segundo (da testa à ponta mais comprida são uns 540 pontos: 0,6 s) |
| Cabelo solto | fica onde está enquanto as mechas crescem: a trança aparece por cima dele. Sai só com a ajuda |
| Ajuda | com 70 % da trança feita, o resto cresce sozinho da raiz para as pontas em 0,8 s, com beirada macia de 48 pontos; o cabelo solto sai junto, na mesma ordem |
| Dedo perto do cabelo | um toque até 24 pontos fora do cabelo vale como no cabelo |
| Menos movimento | para quem pediu menos movimento no aparelho, a mecha aparece inteira na hora, sem crescer |

## 4. Regras

- **RN-1. Nasce na raiz.** Com a trança na mão e o dedo no cabelo, a trança começa junto da testa e cresce pelo
  caminho até o dedo. Nunca aparece primeiro embaixo do dedo quando o dedo está longe da raiz.
- **RN-2. Segue o dedo.** Enquanto o dedo anda pelo mesmo caminho, a mecha cresce atrás dele sem recomeçar da raiz.
  Num caminho novo (outra mecha), cresce da raiz de novo.
- **RN-3. Mecha, não mancha.** A trança feita por um toque vai inteira da raiz até o dedo. Fora da mecha nada muda.
- **RN-4. O cabelo solto convive.** Enquanto as mechas crescem, nenhum cabelo solto some: a trança aparece por cima
  dele. Não fica vão claro nem degrau onde havia cabelo.
- **RN-5. Termina sozinha.** Tirado o dedo antes de a mecha chegar, ela continua crescendo até onde o dedo estava.
- **RN-6. Um gesto, um passo do desfazer.** Tudo o que cresceu por causa de um toque, inclusive depois de tirar o
  dedo e inclusive o que a ajuda completou, volta com um desfazer. Um toque novo com a mecha anterior ainda
  crescendo não perde nada: a anterior termina na hora e é um passo; a nova é outro.
- **RN-10. Uma cor só.** A trança tem a cor do cabelo solto da mesma cliente, nos tons médios e nos brilhos: uma
  trança ao lado de cabelo solto não parece cabelo de outra cor. Os anéis continuam dourados. É a pintura que muda,
  uma vez, fora do jogo (`hue.py`, em `frentes/passagens/materiais/estudio-tranca/`); o jogo não pinta nada a mais.
- **RN-7. Ajuda que se vê.** Com 70 % feita, o resto cresce da raiz para as pontas, com beirada macia, e o cabelo
  solto sai junto, na mesma ordem; no fim a cliente sorri e toca a comemoração, uma vez.
- **RN-8. Dado, não código.** A raiz está na linha do cliente (`roots`). Cliente com pintura de trança e sem `roots`:
  a raiz é o ponto mais alto do cabelo. O motor não nomeia cliente.
- **RN-11. Trança completa recolhe o que voltou.** Com a trança completa, o pente passado na beirada do cabelo pode
  trazer cabelo solto de volta onde não há pintura de trança. Um toque da trança no cabelo faz o resto se completar
  de novo e esse cabelo solto sai; é um passo do desfazer e não há segunda comemoração.
- **RN-12. Desfazer no meio.** Desfazer enquanto uma mecha cresce ou enquanto o resto se completa encerra o gesto onde
  ele está e o tira inteiro: não completa a trança antes, não comemora e a cliente não sorri.
- **RN-13. Um nome, uma coisa.** No alto de cada arquivo do módulo um nome é declarado uma vez só (`var` ou
  `function`). Um segundo com o mesmo nome toma o lugar do primeiro sem aviso.
- **RN-9. O resto não muda.** O pente desfaz como na fatia 8; gaveta, mãozinha, som, tinta, água, corte, pia e o
  Desafio Rápido não mudam. Os testes da fatia 8 continuam passando; os que mediam o redondo embaixo do dedo passam a
  medir a mecha (seção 6, CA-30).

## 5. Desempenho desde o desenho

Sem banco e sem lista que cresce. O caminho de cada ponto do cabelo é calculado uma vez, quando a cliente é montada
(uns 14 mil pontos de uma grade de 4: menos de 30 ms na máquina de teste). Enquanto a mecha cresce, cada quadro
trança poucos redondos e redesenha só a caixa do que mudou. Orçamento: o mesmo da fatia 8 (um movimento do dedo
custa pouco; parado, com nada crescendo, a tela não redesenha).

## 6. Critérios de aceite

- **CA-22.** Dado o cabelo penteado, a trança na mão e o dedo parado embaixo, numa mecha do lado, então a trança
  aparece primeiro perto da raiz, depois no meio do caminho e só depois no dedo; em até 1,5 s está no dedo.
- **CA-23.** Dado o dedo descendo devagar pelo lado desde perto da raiz, então a cada parada a trança está no dedo e
  ainda não está 80 pontos adiante no mesmo caminho.
- **CA-24.** Dado um toque parado embaixo, de um lado, então há trança na tela em três pontos do caminho entre a
  raiz e o dedo; do outro lado do rosto, na mesma altura, não há trança; e o cabelo solto continua na tela, por
  baixo da mecha e longe dela.
- **CA-25.** Dado o dedo tirado logo depois de tocar, então a mecha continua crescendo e chega aonde o dedo estava;
  um desfazer tira a mecha inteira e não sobra trança.
- **CA-26.** Dados dois toques seguidos, o segundo antes de a primeira mecha chegar, então as duas mechas ficam
  completas; um desfazer tira só a segunda; outro tira a primeira.
- **CA-27.** Dada a trança com 70 % feita, então o resto cresce sozinho: um ponto perto da raiz aparece antes de um
  ponto na ponta; em até 2 s a trança está completa, a cliente sorri, a comemoração toca uma vez e não sobra cabelo
  solto; um desfazer volta ao que era antes do último gesto.
- **CA-28.** Dado o aparelho com menos movimento pedido, então a mecha inteira está na tela no mesmo instante do
  toque.
- **CA-29.** Desempenho: um movimento do dedo com a trança e um quadro de mecha crescendo custam pouco (até 12 ms
  em média na máquina de teste); com nada crescendo e o dedo fora, a tela não redesenha.
- **CA-30.** Os testes da fatia 8 (`estudio-tranca`) continuam passando. Mudam só de medida os que liam o redondo
  embaixo do dedo: passam a esperar a mecha chegar antes de medir.
- **CA-31.** Dada a linha de um cliente com pintura de trança e sem `roots`, então a trança cresce a partir do alto
  do cabelo, sem erro.

- **CA-34.** Dada a pintura da trança, então os tons médios e os brilhos dela têm a cor dos do cabelo solto da mesma
  cliente (diferença menor que 0,04 na medida de quanto a tinta é quente), e os anéis continuam dourados.
- **CA-32.** Dado um toque no alto da cabeça, então a trança aparece primeiro junto da testa e depois mais para trás,
  até o dedo.
- **CA-33.** Dado um toque 14 pontos ao lado do cabelo, então nasce uma mecha e o desfazer ganha um passo.

- **CA-35.** Dada a trança completa e o pente passado na beirada do cabelo, de modo que volte cabelo solto e a trança
  continue completa, quando a trança toca ali, então o cabelo solto sai de novo, o desfazer ganha um passo, não há
  outra comemoração, e um desfazer traz o cabelo solto de volta.
- **CA-36.** Dado o resto se completando sozinho, quando se toca em desfazer no meio, então não há comemoração nem
  sorriso e a trança volta ao que era antes do último gesto.
- **CA-37.** Dado o resto se completando sozinho, então o cabelo solto perto da raiz sai antes do cabelo solto longe
  dela (pelo menos 6 quadros antes).
- **CA-38.** Com o relógio da página na mão do teste: 0,3 s depois do toque a mecha passou da metade do caminho (250
  pontos da raiz) e ainda não chegou ao dedo (400 pontos); com 0,6 s chegou. O resto se completa em cerca de 0,8 s.
- **CA-39.** Nenhum arquivo do módulo declara o mesmo nome duas vezes no alto (teste sem navegador, em
  `estudio-arquivos`).

## 7. Fora desta versão

Trança da cor da tinta, inteira de uma cor só (pedido do dono na mesma noite; é a próxima fatia, com a pendência 50).
Cabeça de lado para fazer a trança, sem transição, como no vídeo (pede pintura nova de cada cliente de lado; não cabe
no teto de créditos de hoje). O vídeo do dono como apresentação dentro do jogo. Anel dourado posto por último, com um
toque. Pente que desfaz a trança da ponta para a raiz (hoje desfaz por onde passa). Som próprio de trançar (SonarONE).
Trança no menino.

**Ficou para a fatia seguinte, pelo freio do método** (a revisão independente reproduziu 6 achados, mais que o limite de
5; pendência 54 do jogo): **nos lados do rosto a trança ainda não parece nascer na testa.** O caminho mais curto pelo
cabelo desce pela têmpora, onde a pintura da trança quase não tem trança (as tranças do lado passam por cima da cabeça
e por trás da orelha), então a mecha aparece embaixo da orelha; com o dedo no lado da cabeça aparece um remendo de
pedaços de trança no meio do cabelo liso. No alto da cabeça está certo. O conserto é outro desenho: cada trança da
pintura com o seu próprio caminho, escrito na linha do cliente, e a mecha seguindo esse caminho. Com ele vêm os testes
que medem a raiz nos lados (o ponto "perto da raiz" dos CA-22, CA-24 e CA-31 fica embaixo da orelha) e o som, que hoje
para antes de a mecha terminar de crescer.

## 8. Histórico

- 29/Dez/2026: ficha escrita, a partir das palavras do dono e do vídeo de exemplo dele (28/Dez/2026, noite). Antes da
  ficha, três jeitos foram desenhados fora do jogo e olhados de perto: o cabelo solto que acompanha a trança mais
  próxima deixava pedaços retos recortados no cabelo (rejeitado); o cabelo solto que some em toda a largura da mecha
  abria um buraco junto da orelha (rejeitado); o cabelo solto que some só perto da pintura da trança parecia bom de
  longe.
- 29/Dez/2026, com o código pronto e os testes verdes: olhando a tela de perto, o cabelo solto que some perto da
  pintura da trança deixava um vão claro e degraus junto da orelha. Ficha corrigida antes do conserto (RN-4, RN-7,
  números): o cabelo solto fica por baixo da trança e só sai com a ajuda, com beirada macia. Conhecido e deixado: a
  pintura da trança tem o cabelo liso das têmporas, que aparece junto com a mecha vizinha, por cima do cabelo solto
  (uns 12 pontos, junto do alto da orelha).
- 29/Dez/2026: a segunda parte da palavra do dono ("esse laranja misturado com castanho, isso não faz sentido")
  entrou nesta fatia, porque com a trança que cresce por cima do cabelo solto as duas cores aparecem juntas o tempo
  todo. Medido: as médias das duas pinturas eram quase iguais, mas os brilhos da trança eram dourados e os do cabelo
  solto, acinzentados. A pintura da trança ganhou a cor que o cabelo solto tem em cada claridade, e ficou com a sua
  própria claridade (RN-10, CA-34). Trança em cabelo pintado continua com as cores da pintura (pendência 50).
- 29/Dez/2026, testes do jogo inteiros no código novo: `estudio-pagina`, `estudio-sons` e `estudio-tinta` falharam. Causa:
  o código da trança declarou três nomes que o motor já tinha no mesmo arquivo (`grow`, o trabalho do tônico; `BAND`, o
  alcance da tesoura; `last`, o relógio do cabelo que cai), e o segundo tomou o lugar do primeiro sem aviso: o tônico não
  fazia nada e a tesoura alcançava 12 células em vez de 10. Guarda da classe antes do conserto (RN-13, CA-39), depois os
  três ganharam nome próprio (`lengthen`, `EDGE`, `prior`). A guarda pegou em seguida um quarto nome repetido, no próprio
  conserto da revisão (`drop`, o cabelo que cai).
- 29/Dez/2026, revisão independente, uma rodada: "não pode publicar", 6 achados reproduzidos (1 alto, 2 médios, 3
  baixos). Mais que o limite de 5: a fatia foi partida em vez de consertada inteira. Aqui, cada um com teste antes do
  conserto: o tufo de cabelo solto que voltava ao lado da trança completa e a trança não recolhia (alto; RN-11, CA-35);
  desfazer no meio da ajuda comemorava (RN-12, CA-36); duas regras sem teste (a ordem em que o cabelo solto sai, CA-37;
  os números da seção 3, CA-38). Para a fatia seguinte: a trança dos lados do rosto, os testes da raiz nos lados e o som
  que para cedo (seção 7).
