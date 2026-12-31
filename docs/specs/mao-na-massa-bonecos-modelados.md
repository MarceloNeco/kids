# Mão na Massa — bonecos modelados (personagens de filme de animação)

Pedido do dono (30 e 31/Dez/2026). Ele mandou duas imagens de referência ("Referências") e, vendo os bonecos feitos só
com código: "Seus bonecos redondos irreais e ridículos nao tem nada a ver com as referências que passei". Aprovou o
teste com um boneco modelado ("Pode gastar sim tem o higgsfield"), depois os outros ("Pode fazer os outros, cadê a
vovó?") e, vendo os 12 prontos, a troca dentro do jogo ("Sim aprovado").

Das referências ficou só o jeito: corpo de umas 4 cabeças de altura, cabelo em mechas, olhos grandes, roupa em camadas,
vovó de cabelo branco fofo com coque e óculos redondos. Nenhum personagem, roupa, cena ou cor de outra empresa: as 12
pessoas são as do jogo, descritas com as nossas palavras. As imagens de referência não estão em nenhum repositório.

Vale para as pessoas em 3D: o cozinheirinho, a família (mamãe, papai, vovó, vovô, irmão, irmã, bebê), a Dona Cida e os
três donos de loja. Bichos, carros e o desenho simples de quem não tem 3D não mudam. Substitui, para os bonecos
modelados, as regras R2 a R7 de `mao-na-massa-bonecos.md` (o que muda está na seção "O que muda em fichas antigas").

## Regras

- **M1 · Treze modelos.** Cada pessoa é um corpo modelado com esqueleto: `cozinha/people/<nome>.glb` (forma e
  esqueleto) e `cozinha/people/<nome>.webp` (pintura). São 12 pessoas mais o cozinheiro sem chapéu (para os chapéus
  dos prêmios). Feitos com ferramenta de geração só durante o desenvolvimento, com o "pode" do dono (teto de 100
  créditos no teste e 600 nos outros); no jogo entram como arquivos, e o jogo não chama serviço nenhum.
- **M2 · Os mesmos comandos.** As cenas continuam mexendo nas mesmas alças de antes (pernas, braços, cabeça, tronco,
  sombra) e o esqueleto segue as alças antes de cada desenho (`cozinha/people3d.js`). O braço aponta para onde a alça
  aponta; alça mais curta dobra o cotovelo, mais comprida estica o braço. A perna dá 60 % do passo pedido (são pernas
  mais compridas que as de antes) e, levantada até o ângulo de sentar, dobra o joelho com a canela para baixo. A cabeça
  vai inteira com a alça. O que a mão segura (cesta, garfo) fica na mão. Para sentar (banquinho, carro), o corpo desce
  até o quadril ficar na altura do assento de antes ou, se a canela for mais comprida que isso, até os pés pousarem no
  chão: nunca abaixo dele.
- **M3 · Ninguém fica mais baixo, menos o bebê.** Altura de cada pessoa igual ou maior que a de antes; o bebê agora tem
  corpo de bebê e fica menor (1,6 contra 2,0 do cozinheiro sem chapéu). Adultos mais altos que as crianças. A largura
  deixa de ser medida: corpo de filme é mais esguio que o boneco de brinquedo.
- **M4 · Prêmios.** Os 5 aventais e os 5 chapéus continuam valendo, em todas as 25 combinações: o chapéu de cozinheiro
  é o do modelo; laço, boné, orelhinhas e coroa são as peças de antes, assentadas na cabeça do cozinheiro sem chapéu;
  a cor do avental é trocada na pintura, guardando as dobras do pano (mapa `people/<nome>-apron.webp`; bolinhas no de
  bolinhas, bolso branco no dourado).
- **M5 · Reserva.** Modelo que não chegou: aquela pessoa aparece com o corpo feito em código (o de antes), e o jogo
  segue. O botão de entrar espera os modelos por até 5 segundos. Aparelho sem 3D: desenho simples, e nenhum arquivo de
  modelo é baixado para mostrar.
- **M6 · Peso.** No máximo 12.000 triângulos por pessoa (teto de antes). Parada, cada pessoa custa no máximo 3 desenhos
  por quadro (corpo, cabeça, sombra), mais 1 pelo que segura e 1 pelo chapéu de prêmio. Cada forma até 520 KB, cada
  pintura até 150 KB, os 13 juntos até 7 MB. Limites das cenas iguais (cidade 120, lugar 90, mesa 90).
- **M7 · Rosto pintado.** O rosto do modelo é pintura: não pisca e não abre a boca de alegria. À mesa, a boca de quem
  come (a da cena da mesa) abre por cima da boca pintada, no lugar e do tamanho dela.
- **M8 · Sem internet.** Todos os arquivos de `people/` estão na lista do jogo guardada no aparelho; o leitor de modelos
  vem do motor de imagem (`/motor-pixel/1.0/libs/three-addons/`), guardado uma vez na gaveta do motor.
- **M9 · O que já vale continua valendo.** "Nada tapa nada" (passos, mesa, lugares, cidade), comandos sempre na tela,
  alinhamento, mesa, prêmios, toque: nenhum desses testes é afrouxado. Sem áudio novo. Nenhum texto novo.

## Critérios de aceite

- **CA-1** · Dado o jogo aberto com 3D, Quando os modelos chegam, Então os 13 nomes estão prontos e cada uma das 12
  pessoas é montada com o seu modelo. Teste: `cozinha/teste/people-model.test.js`.
- **CA-2** · Dada cada pessoa, de frente e de lado, Então é uma peça só, com os pés no chão, nada cortado, cabeça e
  corpo no eixo. Teste: `personagens3d.test.js` (o de antes; muda só a faixa de altura aceita, até 3,0).
- **CA-3** · Dada cada pessoa, Então a altura não é menor que a de antes (tabela do teste); o bebê tem pelo menos 1,4.
  Teste: `people-model.test.js`.
- **CA-4** · Dado um boneco modelado, Quando a alça do braço aponta para cima, Então a mão fica acima da cabeça; para a
  frente, Então a mão fica à frente do peito; em descanso, Então fica ao lado do corpo, abaixo do quadril. Quando a alça
  encurta para 0,6, Então a mão fica a 0,6 do alcance e o cotovelo sai da linha do ombro à mão. Teste: idem.
- **CA-5** · Dado um boneco modelado, Quando a alça da perna vai ao ângulo de sentar, Então o joelho fica à frente do
  quadril e o pé abaixo do joelho; Quando as pernas dão o passo de andar, Então um pé vai à frente e o outro atrás, e a
  abertura é menor que a pedida. Dado o corpo sentado e descido (`drop`), Então o quadril fica na altura do assento
  e os pés no chão, nunca abaixo dele. Teste: idem.
- **CA-6** · Dado o cozinheiro com a cesta, Então a alça da cesta está na mão, em descanso e com o braço levantado.
  Dada a cabeça virada pela alça, Então o rosto vira junto. Teste: idem.
- **CA-7** · Dadas as 25 combinações de avental e chapéu, Então cada uma é uma peça só, no chão, nada cortado, no eixo
  (`prizes.test.js`, o de antes); o chapéu de prêmio encosta na cabeça (não flutua nem cobre os olhos); na foto, o
  avental tem a cor do prêmio e o branco continua branco. Teste: `prizes.test.js` e `people-model.test.js`.
- **CA-8** · Dado o jogo aberto sem os modelos (`?semmodelos`), Então todas as pessoas são montadas em código e os
  testes do rosto de antes passam (`characters-look.test.js`, que passa a abrir assim). Dado que só o arquivo do
  cozinheiro falha, Então ele vem em código, os outros modelados, sem erro. Dado um aparelho sem 3D, Então nenhum
  arquivo de `people/` é pedido. Teste: `people-model.test.js`.
- **CA-9** · Dada cada pessoa, Então no máximo 12.000 triângulos e 3 desenhos parada; cada arquivo dentro do teto de M6
  e os 13 juntos até 7 MB. Teste: `people-model.test.js` e `arquivos.test.js`.
- **CA-10** · Todo arquivo de `people/` está na lista do jogo e existe; a lista do motor tem o leitor de modelos.
  Teste: `arquivos.test.js`.
- **CA-11** · À mesa, o garfo chega à boca, os rostos ficam inteiros e os nomes fora dos rostos, de 1 a 6 pessoas.
  Teste: `mesa3d.test.js` e `sight-table.test.js` (os de antes).
- **CA-12** · A bateria inteira de `cozinha/teste/` passa. Teste: a bateria.
- **CA-14** · Dada a casa da Dona Cida em celular em pé (390 × 844 e 360 × 640) e deitado, tablet deitado e tela larga, Então a cabeça dela
  aparece inteira, dentro da cena, e o balão da fala não fica em cima do rosto (no tablet deitado e na tela larga o
  balão fica ao lado da cabeça). Teste: `people-model.test.js`. Achado olhando as fotos da primeira montagem: como
  modelo ela é mais alta e a cabeça é menor, e ficava atrás do próprio balão; nessa cena ela tem a altura de antes.
- **CA-15** · Dado um passo da receita em 3D com o cozinheiro modelado, Então ele está de pé atrás da bancada: quadril,
  peito e cabeça ficam para trás da borda de trás do tampo, com folga de 0,3. Não pode: o corpo atravessar o tampo e
  parecer um busto pousado nele. Teste: `people-model.test.js`. Achado nas fotos da primeira montagem.
- **CA-16** · Dado o botão de entrar esperando os modelos, Então ele mostra um sinal de espera desenhado (três bolinhas,
  sem texto novo), parado quando o aparelho pede menos movimento. Não pode: só ficar mais claro, sem dizer que está
  trabalhando. Teste: `people-model.test.js`.
- **CA-17** · Dado um passo em que a cabeça do cozinheiro modelado ficaria com menos de um quinto do lado menor da cena,
  Então ele cresce em volta da altura da cabeça até cumprir a regra (nunca encolhe). Teste: `sight-tablet.test.js` (o de
  antes: panqueca, bolo de cenoura e pizza em 962 × 601).
- **CA-18** · Dadas as três lojas em celular em pé (360 × 640, 390 × 844, 412 × 915), tablet em pé e telas deitadas,
  Então o rosto do dono da loja aparece inteiro e nada da página (nome de produto, botão) fica em cima dele. Em pé, o dono
  modelado tem a altura do boneco de antes. Não pode: o nome de um produto tapar o rosto. Teste: `people-model.test.js`.
- **CA-19** · Dado um passo da receita em celular deitado (844 × 390), Então a parede e a bancada passam dos dois lados
  da imagem. Não pode: a ponta da parede ou da bancada aparecer. Teste: `people-model.test.js`.
- **CA-13** · Bonito de ver e parecido com o que o dono aprovou. Sem teste: conferido em fotos tiradas dentro do jogo
  (cidade, lugares, passos, lavar as mãos, mesa, prêmios).

## Desempenho desde o desenho

Sem servidor e sem dado. O jogo passa de 2,9 MB para 9,2 MB (13 modelos e dois mapas de avental, 6,5 MB); os modelos são lidos uma vez,
ao abrir a página, todos juntos, e cada cena monta os seus bonecos na hora, sem esperar (por isso a reserva de M5). Cada
modelo tem uma pintura de 1024 × 1024 pontos; a pintura de um avental de outra cor é feita uma vez, na primeira vez que
aparece. Seguir as alças custa umas 30 contas de matriz por pessoa e por quadro. Medir antes e depois, com as mesmas
telas: desenhos por quadro na cidade, num lugar, num passo, na mesa e nos prêmios.

## O que muda em fichas antigas

`mao-na-massa-bonecos.md`: R3 (piscar), R4 (boca aberta de alegria) e CA-1 a CA-5 valem só para o corpo feito em código
(a reserva): `characters-look.test.js` e o teste da foto da família no meio de uma piscada (`layout-edges.test.js`)
passam a abrir a página sem os modelos. R6 e CA-6 passam a medir só a altura, com a exceção do bebê; R7 e CA-7 (7
desenhos por pessoa) viram o teto de M6.

`mao-na-massa-mesa-3d.md`: o tamanho de cada pessoa à mesa, que era uma tabela por pessoa, é um só para os modelados
(cada modelo já tem o seu tamanho); o nome de quem está longe fica acima do círculo do rosto.

`mao-na-massa-nada-tapa-nada.md`, R4 (a cabeça com o chapéu tem pelo menos 20 % do lado menor da cena): a regra e o
teste não mudam. A cabeça do modelo é a de uma criança de verdade, menor que a do boneco de brinquedo; para cumprir a
regra, nos passos da receita o cozinheiro modelado fica maior e mais baixo atrás do balcão (aparece do peito para cima).

`mao-na-massa-cidade-lugares.md`, CA-3 (o cozinheiro não ficou menor em cada lugar): a regra e o teste não mudam. Na
fazendinha o modelado, que senta mais baixo por ter pernas compridas, é um pouco maior e o banquinho mais alto, para
ficar com a mesma altura na tela; a sombra redonda dele, que ficaria embaixo do banquinho, não é desenhada.

`personagens3d.test.js`: a alça do tronco de um modelado fica no peito (a parte que respira), e a faixa de altura
aceita vai até 3,0.

## Fora desta versão

Piscar e abrir a boca nos modelados; dedos que fecham em volta do que seguram; roupas novas nos prêmios; escolher tom de
pele e cabelo; modelo mais leve para quem está longe; bichos e carros; o desenho simples de quem não tem 3D.

## Histórico

- 31/Dez/2026 — ficha criada depois do "Sim aprovado" do dono; testes gravados vermelhos antes do código.
- 31/Dez/2026 (segunda conversa, a que publicou) — olhando de perto as fotos da primeira montagem: CA-15 (o busto em
  cima da bancada), CA-16 (o botão que espera sem dizer nada) e CA-17 (a cabeça um fio menor que a regra em três passos
  do tablet deitado), cada um com teste vermelho antes do conserto; o carro da rua dentro do carro do cozinheiro está na
  ficha `mao-na-massa-cidade-lugares.md` (CA-10). O vovô andando foi fotografado de lado: está reto (quadril, peito e
  cabeça na mesma linha); o que parece inclinação é a barriga do desenho dele. Sem mudança.
- 31/Dez/2026 — bateria inteira (87 arquivos): achou que, recuado para trás da bancada, o cozinheiro encostava a
  cabeça nos enfeites da parede em alguns passos (90 % a 93 % da cabeça à vista); a parede da cozinha dos passos foi 0,7
  para trás. O teste de lavar as mãos tocava no menu antes de ele aparecer (o botão de entrar agora espera os modelos):
  passou a esperar. Erros plantados, um por vez: 13, 11 acusados de primeira; um escapou e apertou o teste (o carro
  estacionado perto demais da outra faixa só era pego por sorte: o CA-10 agora mede a distância ao meio da rua); um não
  muda nada na tela dos testes (a regra de menos movimento do sinal de espera está escrita duas vezes).
- 31/Dez/2026 — revisão independente, uma rodada (outro modelo, sem contexto): "não pode publicar", 5 achados
  reproduzidos (1 alto, 2 médios, 2 baixos), no limite do método. Consertados, cada um com teste vermelho antes: (1)
  **alto, regressão desta fatia:** em pé, o nome de um produto tapava o rosto do dono do mercadinho e da feira (CA-18);
  (2) médio: na Dona Cida, em 360 × 640, o balão tapava as duas cabeças (CA-14 ganhou esse tamanho e mede o balão em cima
  do cozinheiro; em pé, as cabeças ficam abaixo do balão); (3) médio: em celular deitado aparecia a ponta da parede, e
  olhando a foto do conserto também a da bancada (CA-19; as duas ficaram mais largas). Ficaram em
  `cozinha/PENDENCIAS.md` 53: (4) baixo, dirigindo, os joelhos do cozinheiro atravessam o capô do carro; (5) baixo, o
  cozinheiro de chapéu tem dois bolsos cor de pele atrás, que de costas parecem pele; e, do conserto (2), na Dona Cida em
  360 × 640 os dois ficam pequenos (cabeça de 15 pontos).
