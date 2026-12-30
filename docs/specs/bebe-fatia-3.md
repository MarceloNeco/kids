# Nana Neném · fatia 3: as trocas de cena com movimento

Pedido do dono em 30/Dez/2026: "deixa o jogo mais completo e com transições que fazem mais sentido" (quadro,
`docs/quadro-de-projeto/cuidar-do-bebe/0-para-que-serve.md`, seção 14) e, no mesmo dia, pela outra conversa dele: "já pode fazer tudo e a
gente vai testando e construindo, não precisa esperar meu teste". Vale tudo o que está em `bebe-fatia-1.md` e `bebe-fatia-2.md`; aqui só o
que muda. Item 5 de `nana-nenem/PENDENCIAS.md`.

## Como é hoje e o que muda

Hoje, quando ele muda de lugar, uma pintura some e outra aparece: no tapete ele se apaga parado enquanto a mamãe sobe; do colo ao ombro
uma pintura vira a outra; no trocador o fundo troca debaixo dele; no berço ele aparece já deitado. O bebê nunca é visto **indo** de um
lugar ao outro.

Passa a ser assim: em toda troca em que ele muda de lugar, ele é visto fazendo o caminho. Nenhuma pintura nova: são as mesmas, movidas.

## Regras

- **RN-52.** Do tapete (ou do trocador) aos braços da mamãe (colo, ombro, ninar): ele sai do lugar, vem para perto (fica um pouco maior
  e a sombra dele no tapete some) e vai até onde está nos braços dela, que sobe ao encontro. Chega lá com o tamanho e a inclinação que
  tem na pintura dela. A volta (dos braços ao tapete) é o mesmo caminho ao contrário.
- **RN-53.** Dos braços ao berço: ele sai dos braços dela, inclinado como estava, e é deitado no berço, endireitando no caminho; ela sai
  por baixo. De manhã, do berço ao tapete: ele sobe do berço e pousa no tapete.
- **RN-54.** Do tapete ao trocador a tela anda para o lado: o trocador vem da direita e o tapete sai pela esquerda (na volta, o
  contrário), ele é levantado no meio do caminho e pousa. A manta aberta do tapete vai com o tapete. Nunca aparece um pedaço de tela sem
  fundo.
- **RN-55.** Do colo ao ombro (e do ombro ao ninar) a pintura se move: o bebê sobe do colo ao ombro dentro da pintura enquanto uma vira
  a outra; ela não é só apagada.
- **RN-56.** Do colo ao paninho ou à mamadeira (pinturas iguais, menos o que cobre): ela o aconchega, um movimento pequeno, enquanto a
  pintura muda.
- **RN-57.** A troca que vai com o dedo segue o dedo nos dois sentidos, pelo mesmo caminho. A que vai sozinha dura entre 0,7 e 1,4
  segundo quando ele muda de lugar; a que só muda a pintura continua com 0,45 s.
- **RN-58.** Nunca dois bebês separados: enquanto os dois desenhos dele estão bem visíveis ao mesmo tempo, um está sobre o outro (a
  distância entre os dois rostos é menor que meia largura de rosto).
- **RN-59.** Sem salto: entre dois quadros o rosto dele não anda mais do que andaria a três alturas de tela por segundo, e nada
  começa nem termina fora do lugar: parado, antes e depois da troca, tudo está exatamente onde sempre esteve.
- **RN-60.** Com "menos movimento" pedido no aparelho nada viaja: uma pintura vira a outra, como era, em 0,45 s.
- **RN-61.** O que já valia continua: um toque durante a troca não se perde; solto no meio, o passo volta; o rosto dele nunca fica
  coberto pela gaveta; sem a placa gráfica (WebGL) as trocas acontecem sem as dobras da pintura, e o cuidado termina.

## Critérios

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-80 | ele pede mamar, no tapete | arrasto a mamadeira até ele e seguro | no caminho o desenho dele sai do lugar do tapete, fica maior no começo, e chega onde está o rosto dele no colo, com o tamanho e a inclinação de lá; solto antes do fim, volta pelo mesmo caminho e termina exatamente onde estava |
| CA-81 | qualquer troca em que ele muda de lugar | olho quadro a quadro | enquanto os dois desenhos dele estão bem visíveis, os rostos estão a menos de meia largura de rosto um do outro; o rosto nunca anda mais rápido que três alturas de tela por segundo |
| CA-82 | ele arrotou no ombro | a troca para o tapete acontece sozinha | dura entre 0,7 e 1,4 s; ele sai dos braços dela e pousa no tapete; no fim o desenho dele não tem nenhum movimento sobrando e a mamãe saiu |
| CA-83 | ele pede a fralda | começo a troca e depois termino | o trocador vem da direita enquanto o tapete sai pela esquerda, a tela sempre coberta; ele sobe no meio do caminho; na volta, o contrário; no fim os fundos estão no lugar de sempre |
| CA-84 | ele pede o arroto, no colo | arrasto até o ombro | o lugar dele na pintura do colo sobe em direção ao ombro e o da pintura do ombro vem de baixo, até cada um ficar no seu lugar |
| CA-85 | ele dormiu nos braços | arrasto o berço até ele | ele sai dos braços inclinado, endireita no caminho e termina deitado no berço, reto, no tamanho de sempre; a mamãe saiu por baixo |
| CA-86 | é noite, ele dorme no berço | escolho "mais um dia" | ele sobe do berço e pousa no tapete, os dois desenhos sempre um sobre o outro |
| CA-87 | "menos movimento" pedido | qualquer troca | o desenho dele não viaja, os fundos não andam, e a troca dura 0,45 s |
| CA-88 | no colo | puxo o paninho (ou a mamadeira) | durante a troca a pintura tem um pequeno movimento de aconchego, que acaba no fim |
| CA-89 | quatro tamanhos de tela | ele vai do tapete ao colo e volta | em nenhum quadro o desenho dele que viaja fica todo fora da tela enquanto está visível |
| CA-90 | sem WebGL | ele vai do tapete ao colo, ao ombro e ao tapete | as trocas acontecem e o cuidado termina, sem erro |

## Fora desta fatia

A ponta da manta que dobra como pano, e não como cartão (item 10 das pendências do jogo). As mãos da mamãe aparecendo quando ela o pega
no tapete (pintura nova: pede crédito de imagem). Sons e vozes (SonarONE). Segunda idade, velinha, banho, papinha, álbum.

## Histórico

- 30/Dez/2026: ficha escrita, testes vermelhos antes do código (`nana-nenem/teste/moves.test.js`).
- 30/Dez/2026: código (Nana Neném 0.2.0). Como ficou, visto quadro a quadro na tela antes de publicar:
  - Aos braços: ele vai direto ao lugar onde ela o espera, na beira de baixo da tela, e chega um pouco antes dela; dali ela o levanta. O
    desenho dele do tapete passa por cima da pintura dela até o encontro e some em um décimo do caminho, já no lugar. O tempo desse caminho
    anda reto (a suavidade está no próprio caminho); solto no meio, ele volta um pouco mais devagar do que foi.
  - Do colo ao ombro: a pintura nova fica inteira antes de a antiga sair, para a mamãe nunca ficar transparente. No ombro a cabeça dele
    fica ao lado do rosto dela, então o pedaço dele que anda é menor e vai só meio caminho (`PART` em `app.js`), ou o rosto dela era puxado
    junto.
  - Dois testes mudaram a forma de medir, sem mudar a regra: a velocidade do rosto (RN-59) é medida contra o quadro de pelo menos 30 ms
    antes (o relógio de um quadro só é grosseiro demais), e "no meio do caminho" é o quadro mais perto da metade do caminho, não o do
    meio da contagem (um aparelho lento desenha poucos quadros).
