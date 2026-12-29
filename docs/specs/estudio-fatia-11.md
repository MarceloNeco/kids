# Peluqueria, cortar cabelo — fatia 11: a trança dos lados nasce na testa e desce por trás da orelha

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #54.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 11, item 20).
De onde vem: a revisão independente da fatia 10 (`estudio-fatia-10.md`, seção 7) reproduziu que, nos lados do rosto, a
mecha aparece embaixo da orelha e não na testa, e que um dedo no lado da cabeça faz um remendo de pedaços de trança.
Saiu daquela fatia pelo freio do método. O dono pediu (28/Dez/2026) que a trança pareça **trançar**, e o vídeo de
exemplo dele mostra a trança nascendo junto da testa e descendo.

Esta ficha muda só **por onde passa o caminho** de uma mecha (RN-1 e a linha "Caminho" dos números da fatia 10). A
velocidade, a largura, a ajuda, o cabelo solto, o pente, o desfazer e o resto continuam como lá.

## 1. O que é

Com a trança na mão, a criança toca numa trança que cai ao lado do rosto. A mecha nasce no canto da testa, desce pela
lateral da cabeça, acompanhando as tranças pintadas ali, some atrás da orelha e reaparece embaixo dela, descendo reta
até o dedo. Um toque no lado da cabeça faz um pedaço de trança que começa na testa e vai até o dedo, sem remendo. No
alto da cabeça nada muda.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Raiz (`roots` da menina) | só o alto da testa, de um canto da têmpora ao outro: pontos a cada 15 de distância, mais ou menos, de (438, 224) a (602, 224). Os pontos junto da orelha saem |
| Onde o cabelo cai (`hangs`, novo, na linha do cliente) | altura da pintura a partir da qual o cabelo cai solto: 400 na menina (logo acima de onde as tranças saem de trás da orelha) |
| Acima de `hangs` | o caminho mais curto por dentro da pintura da trança, a partir da raiz (como na fatia 10) |
| De `hangs` para baixo | reto para baixo, coluna por coluna |
| Alto de cada coluna abaixo de `hangs` | continua da pintura logo acima, se houver; senão, do ponto trançado da cabeça mais perto (a trança passa por trás da orelha ou do rosto) |
| Passagem por trás | não gasta tempo: a mecha reaparece embaixo no quadro seguinte |
| Cliente sem `hangs` | o caminho mais curto pelo cabelo inteiro, como na fatia 10 |

## 4. Regras

- **RN-14. Nasce na testa, também dos lados.** Um toque numa trança que cai ao lado do rosto faz a mecha aparecer
  primeiro junto do canto da testa, depois na lateral da cabeça, e só depois embaixo da orelha.
- **RN-15. Acompanha as tranças.** Na lateral da cabeça a mecha segue da testa até o dedo pelo caminho mais curto por
  dentro da pintura da trança. Como a raiz é só o alto da testa, esse caminho corre ao longo das tranças pintadas, não
  atravessado.
- **RN-15a. O cabelo entre as tranças acompanha a trança mais perto.** Um toque no cabelo liso entre as tranças, ou ao
  lado delas, faz a trança mais perto do dedo, da testa até junto do dedo, numa peça só: o caminho de um ponto de
  cabelo liso é o da trança mais perto dele e mais o passo até ele, nunca um caminho comprido pelo cabelo liso
  (revisão de 29/Dez/2026: junto do rosto, do lado direito, apareciam dois pedaços soltos).
- **RN-16. O que cai, cai reto.** De `hangs` para baixo a mecha desce reta, na coluna do dedo. Nada de trança aparece
  ao lado dessa coluna além da largura da mecha.
- **RN-17. Por trás da orelha.** Entre a cabeça e a parte que cai a mecha não desenha nada (a orelha e o rosto estão
  na frente) e não para: a parte de baixo começa assim que a de cima chega.
- **RN-18. A ajuda segue a mesma ordem.** O resto que se faz sozinho vai da testa para a lateral e dali para as pontas.
- **RN-19. Dado, não código.** `hangs` e `roots` estão na linha do cliente em `clients.js`. O motor não tem número de
  nenhum cliente. Cliente sem `hangs` funciona como na fatia 10.
- **RN-20. O som dura enquanto a mecha cresce.** O som de trançar não para antes de a última mecha do gesto terminar
  de crescer (hoje desliga antes, e num toque rápido corta ao soltar o dedo). Só vale para o que continua sozinho
  depois de o dedo sair (a mecha e o resto da trança): o pente e as outras ferramentas param ao soltar, como antes.
  Vale também para o resto que se faz sozinho e para o trecho em que a mecha passa por trança que já existe.
- **RN-21. O resto não muda.** No alto da cabeça a mecha continua nascendo junto da testa e inteira (o CA-32 da
  fatia 10 passa sem mudança), mas não é mais a mesma, ponto por ponto: a raiz agora é só o alto da testa e o caminho
  segue a tinta da trança, então fora do meio da cabeça a mecha pega tranças vizinhas diferentes (revisão de
  29/Dez/2026: a primeira redação dizia "a mesma da fatia 10"). Velocidade, largura, ajuda aos 70 %, cabelo solto, pente, desfazer,
  menos movimento, gaveta, tinta, água, corte, pia e o Desafio Rápido ficam como estão; os testes de hoje passam sem
  alteração, menos um: o CA-38 da fatia 10 mede a velocidade da mecha pelo tempo em que ela chega a dois pontos, o
  caminho até eles ficou mais comprido e os tempos do teste mudaram com ele (a velocidade é a mesma, 900). Os pontos "perto da raiz" dos CA-22, CA-24 e CA-31 da fatia 10, que ficam embaixo da orelha, continuam
  valendo como pontos do caminho; quem mede a raiz na testa são os critérios novos desta ficha.

## 5. Desempenho desde o desenho

Volume: uma cliente por vez; a grade do cabelo tem 91 mil células e cerca de 25 mil podem ser trançadas. Nada vem da
rede. O caminho é calculado uma vez por cliente, ao montar (hoje 18 a 25 ms): a parte de cima continua igual; a de
baixo é uma passada pelas colunas mais, para cada coluna que começa atrás de algo, a busca do ponto da cabeça mais
perto. Orçamento: o cálculo inteiro em menos de 60 ms no computador de teste e menos de 240 ms com o processador 4
vezes mais lento (é feito uma vez, ao montar a cliente, não a cada quadro). O custo por quadro de uma mecha crescendo não muda (1,4 ms medido na fatia 10). "10 vezes o
volume": não se aplica, o tamanho da grade é fixo.

## 6. Critérios de aceite

- **CA-40.** Dado o cabelo penteado e a trança na mão, quando o dedo toca numa trança que cai do lado esquerdo, embaixo
  (375, 760), então fica trançado primeiro um ponto junto do canto da testa, depois um ponto da lateral da cabeça,
  depois um ponto logo abaixo da orelha, depois o ponto do dedo, nessa ordem de quadros. O mesmo do lado direito.
- **CA-41.** Dado o mesmo toque, quando a mecha termina, então há trança à vista na lateral da cabeça, da testa até a
  altura da orelha, numa peça só com a que cai (sem buraco maior que 24 pontos fora da passagem por trás da orelha), e
  não há trança à vista a mais de 40 pontos da coluna do dedo de `hangs` para baixo.
- **CA-42.** Dado um toque no lado da cabeça (345, 300), então a trança à vista é uma peça só, ligada à raiz (nenhum
  pedaço solto), e o ponto junto do canto da testa fica trançado antes do ponto do dedo.
- **CA-43.** Dado um toque no alto da cabeça, então a mecha nasce junto da testa, como na fatia 10 (CA-32 continua
  passando sem mudança).
- **CA-44.** Dada a ajuda se fazendo sozinha, então a trança e o cabelo solto vão da raiz para as pontas, como na
  fatia 10 (CA-27 e CA-37 de lá, sem mudança: um ponto logo abaixo da orelha antes da ponta do mesmo lado).
- **CA-45.** Dada a linha de um cliente com pintura de trança, sem `hangs` e com a raiz da fatia 10 (até as orelhas),
  então o caminho é o da fatia 10: num toque embaixo, do lado, a mecha aparece embaixo da orelha e o canto da testa
  fica solto (na página, com a linha trocada).
- **CA-46.** O motor (`hair.js`) e a tela (`studio.js`) não têm a altura nem os pontos da raiz da menina: `hangs` e
  `roots` só têm valor em `clients.js`, e o motor lê `hangs` da linha (teste sem navegador).
- **CA-47.** Dado um toque rápido (dedo solto antes de a mecha terminar), então o som de trançar continua ligado
  enquanto a mecha cresce e desliga quando ela termina.
- **CA-48.** O cálculo do caminho leva menos de 60 ms, e menos de 240 ms com o processador 4 vezes mais lento.
- **CA-49.** Dado um toque numa trança que cai junto do rosto, com outra trança ao lado, então de onde o cabelo cai até o dedo
  não há trança a mais de 40 pontos da coluna do dedo (um erro plantado que desligava a queda reta deixava todos os
  testes acima verdes: a mecha passava para a trança vizinha).
- **CA-50.** Dado um toque no cabelo solto ao lado de uma trança que cai, então essa trança se faz até a altura do
  dedo (sem a queda reta não aparecia nada).
- **CA-51.** Dado um toque no cabelo entre as tranças da cabeça, junto do rosto (entre o olho e a orelha, e na
  orelha), dos dois lados, então a trança é uma peça só, nasce no canto da testa e chega junto do dedo.
- **CA-52.** Dado o resto da trança se fazendo sozinho, então o som de trançar está ligado em todos os quadros
  (faltava o teste; o código já fazia).
- **CA-53.** Dada uma trança feita e desfeita pelo pente só no alto, quando um toque embaixo refaz a mecha, então o som
  de trançar está ligado em todos os quadros, também enquanto a mecha passa pela trança que já existe.

## 7. Fora desta versão

Uma trança de cada vez, com a largura exata de cada trança pintada (a mecha tem 34 pontos e pega um pouco das
vizinhas; pediria traçar cada trança da pintura). O pente que abre a risca. A cabeça de lado (pinturas novas, acima
do teto de créditos). Trança em cabelo pintado e água na trança (pendência 50). Som próprio de trançar (SonarONE).
Trança no menino.

## 8. Histórico

- 29/Dez/2026: ficha escrita. Antes dela, o desenho foi provado fora do jogo (`proto.py` e figuras em
  `frentes/passagens/materiais/estudio-tranca/proximo/`): com as três regras a mecha nasce no canto da testa, desce
  pela lateral e cai reta, dos dois lados. A proposta anterior (traçar o caminho de cada trança à mão na linha do
  cliente) ficou de fora: muito dado para um ganho pequeno, e fica anotada na seção 7.
- 29/Dez/2026, código: os sete testes ficaram verdes. Mudou um teste antigo (CA-38 da fatia 10, só os tempos) e a
  RN-20 ganhou o seu limite (só o que continua sozinho mantém o som). Um erro plantado que desligava a queda reta não
  foi pego por nenhum teste e mudava as fotos: entraram o CA-49 e o CA-50.
- 29/Dez/2026, revisão independente (uma rodada): "pode publicar", 4 achados reproduzidos (1 médio, 3 baixos). Cada um
  com teste antes do conserto: RN-15a e CA-51 (remendo junto do rosto, do lado direito), CA-52 (teste que faltava),
  CA-53 (som mudo ao passar por trança pronta); RN-21 e CA-43 reescritas (o alto da cabeça não é "a mesma" mecha).
