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
- **RN-57.** A troca que vai com o dedo segue o dedo nos dois sentidos, pelo mesmo caminho. A que acontece sem passo nenhum (quando um
  cuidado termina, quando o pedido dele muda, de manhã) dura entre 0,7 e 1,4 segundo quando ele muda de lugar; a que só muda a pintura
  continua com 0,45 s. O passo feito com um toque continua levando os 2 segundos da RN-5 da fatia 1 (esclarecido na revisão).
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

## Revisão independente (30/Dez/2026)

Uma revisão, por quem não escreveu: "não pode publicar", 6 achados reproduzidos (3 médios, 3 baixos). Passou do limite de 5 do método,
então a fatia foi partida: os três médios entram aqui, cada um com o teste vermelho antes; os baixos ficam escritos.

- **RN-62.** Uma troca de cena que começou vai até o fim antes de a próxima começar: um cuidado tocado no meio de uma troca fica
  guardado (o toque não se perde) e o passo dele só anda quando a troca termina. Se o que se pede é voltar para onde ele estava, a troca
  volta pelo mesmo caminho, de onde está. Nunca um salto.
- **RN-63.** Na manhã em que o nome ainda não foi escolhido ele também é visto subindo do berço ao tapete; o nome é perguntado com ele
  já a caminho.
- **RN-64.** Os testes conferem o que foi de fato entregue ao pintor das pinturas inteiras (a mamãe e ele dormindo), e não só o que o
  jogo conta; e um teste olha os pontos da tela para ver que o pedaço da pintura que anda, anda.

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-91 | ele arrotou e está voltando do ombro ao tapete | toco a fralda no meio do caminho | o toque vale; ele termina o caminho até o tapete e só então a tela anda para o trocador; em nenhum quadro ele salta |
| CA-92 | ele volta do trocador, ou sobe do berço de manhã | toco um cuidado no meio do caminho | o tapete não dá tranco, o trocador não some enquanto está na tela, o tamanho dele não salta, e o caminho vai até o fim |
| CA-93 | ele no tapete | levo o sol à lua e de volta, em seguida | a mamãe vem com os braços e volta pelo mesmo caminho; ninguém salta; ele termina onde estava |
| CA-94 | segunda manhã, sem nome | escolho "mais um dia" | ele é visto subindo do berço ao tapete (mais de 12 quadros), os dois desenhos um sobre o outro, e o nome é perguntado |
| CA-95 | no colo | o pintor recebe a pintura com o pedaço dele levado 30 pontos para cima | em volta do rosto dele a tela mudou e o que estava lá é achado 30 pontos acima; longe dele nada mudou |

Os testes CA-80 a CA-90 passam a conferir também, em todo quadro, que a mamãe e ele dormindo foram entregues ao pintor onde o jogo
conta (`honest`), que ele não salta de um desenho para outro (`together`), que a sombra dele some quando é levantado e que o desenho dele
fica por cima da pintura dela até chegar aos braços (CA-80).

Conhecido e deixado (pendências do jogo, itens 11 e 12): a manta aberta muda de tamanho enquanto sai com o tapete a caminho do
trocador; em pé, a caminho dos braços dela o rosto dele passa por trás da gaveta por um instante (ela o espera na beira de baixo da
tela). A RN-61 vale para ele parado.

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
- 30/Dez/2026: revisão independente e consertos (seção "Revisão independente"). O que mudou no código: uma troca que começou termina
  antes da próxima, e volta pelo mesmo caminho quando se pede a volta (`mixing`; o passo espera em `work`); na manhã do nome ele sobe
  do berço (`morning`); o tamanho dele é o do lugar onde está, não o do lugar pedido (o zoom do trocador seguia o pedido e dava um
  salto). Dois defeitos que os testes novos acharam e a revisão não tinha visto: o trocador sumia de uma vez com um pedaço ainda na
  tela, porque as pinturas de fundo são mais largas que a tela (agora tapete e trocador andam como uma tira só, `strip`); e ele crescia
  depressa demais ao sair dos braços (o tamanho agora muda pelo tempo do caminho, não pela posição). O caminho sozinho passou de 1,05
  para 1,2 s: a 1,05 a velocidade do rosto ficava perto demais do limite da RN-59.
