# Nana Neném · soltar em cima dele vale

Ficha de mudança (SDD). Jogo: `nana-nenem/`. Versão: 0.3.1. Pedido do dono em 30/Dez/2026, jogando no celular:

> "você está colocando fralda, está arrastando o dedo para cima, tá muito esquisito, né? E no desktop, como é que vai ser isso? Você
> arrasta o dedo para cima no celular, ele parece que ele não aceita quando você arrasta para cima. Tem que ser exatamente ali, deixar um
> tempo, tá esquisita a navegação"

## Como é hoje

Uma coisa da gaveta (fralda limpa, lencinho, paninho, mamadeira, o berço) só vale enquanto o dedo a **segura** a menos de 80 pontos de
um ponto do desenho (o quadril, a boca), pelo tempo do passo (2 a 3 segundos). Solta antes de 90 % do passo, ela volta para a gaveta e
o passo volta ao começo (RN-5 e RN-18 de `bebe-fatia-1.md`). Um toque na coisa, sem arrastar, já faz o passo sozinho. Os gestos da mão
(carinho, tapinhas, segurar) também só valem perto de um ponto.

## Regras novas

- **RN-95.** (muda a RN-5 e a RN-18 da fatia 1) Uma coisa arrastada e **solta em cima do alvo** termina o passo sozinha, no tempo do
  passo, como já acontece com o toque na coisa. Não é preciso segurar.
- **RN-96.** O alvo de uma coisa que vai até ele é **ele inteiro**: no tapete e no trocador, o desenho dele todo (acima da gaveta); no
  colo da mamãe, ao redor dele nos braços dela (o mesmo lugar onde hoje um cuidado começa). O alvo da fralda usada continua sendo o
  cesto, na gaveta.
- **RN-97.** Segurar a coisa em cima do alvo continua fazendo o passo andar, agora nele inteiro.
- **RN-98.** Solta **fora** do alvo, a coisa volta para a gaveta e o passo não anda sozinho: volta, ou fica onde parou, como hoje
  (RN-18 da fatia 1). Levar a coisa de volta à gaveta é o jeito de desistir.
- **RN-99.** Os gestos da mão (carinho, tapinhas, segurar) valem nele inteiro, e um toque curto em qualquer lugar dele faz o passo
  sozinho. Balançar (ninar) não muda: já vale numa área grande.
- **RN-100.** Enquanto o passo anda sozinho depois de solta, a coisa fica onde foi solta e some aos poucos; não pula de volta para a
  gaveta.
- **RN-101.** Começar um cuidado arrastando o ícone até ele: aceito o cuidado, soltar em cima dele deixa o primeiro passo seguir
  sozinho (hoje voltava e o cuidado se desfazia). Levado para fora dele antes de soltar, desfaz, como hoje. Um dedo rápido, que joga
  o ícone em cima dele e solta no mesmo instante, também começa o cuidado.
- **RN-102.** Não muda: o toque na coisa, o teclado, a ajuda, o que ele recusa (vira o rosto, nada começa), a escolha entre paninho e
  mamadeira (RN-33), as regras do dia (`day.js` não é tocado).

No computador vale o mesmo com o mouse: arrastar e soltar em cima dele, ou um clique na coisa.

## Critérios de aceite

Testes em `nana-nenem/teste/drop.test.js`, escritos antes do código.

- **CA-141.** Dado o passo da fralda limpa, quando ela é arrastada até o rosto dele (longe do quadril) e solta na hora, então o passo
  termina sozinho; enquanto anda, a fralda está onde foi solta e não na gaveta. Em pé e deitado.
- **CA-142.** Dado o mesmo passo, quando a fralda é levada até ele e depois de volta à gaveta e solta lá, então nada anda sozinho
  e a fralda está na gaveta.
- **CA-143.** Dado o passo de tirar a fralda usada, quando ela é arrastada até o cesto e solta na hora, então o passo termina sozinho.
- **CA-144.** Dado o passo do lencinho, quando ele é arrastado até ele e solto na hora, então o passo termina sozinho.
- **CA-145.** Dado o neném no tapete pedindo mamar, quando o ícone é arrastado até ele e solto na hora, então a mamãe o pega e o
  cuidado segue no passo seguinte; quando é levado até ele e depois de volta à gaveta, o cuidado se desfaz.
- **CA-146.** Dado ele no colo, quando o paninho (ou a mamadeira) é solto em cima dele, fora do ponto da boca, então o passo termina
  sozinho, cada um na sua pintura.
- **CA-147.** Dado o passo do carinho, quando há um toque curto nele, longe do ponto da cabeça, então o passo termina sozinho; e
  esfregar ali faz o passo andar.
- **CA-148.** Dado o passo da fralda limpa, quando ela é segurada em cima do rosto dele, então o passo anda.
- **CA-149.** Dado ele nos braços para ninar, já balançado, quando o berço é arrastado até ele e solto na hora, então ele vai para o
  berço.
- **CA-150.** As baterias antigas do jogo passam, com as mudanças escritas abaixo.
- **CA-151.** Dado o neném no tapete pedindo mamar, quando o ícone é jogado em cima dele e solto no mesmo instante (antes de a tela
  se desenhar de novo), então o cuidado começa e segue sozinho. E no CA-143: a fralda usada solta no cesto não aparece duas vezes.

### Testes antigos que mudam (a regra deles mudou: "solto no meio, volta" passou a ser "solto fora dele, volta")

Em todos, o dedo soltava a coisa em cima dele e o teste esperava a volta. Agora o dedo leva a coisa de volta à gaveta antes de soltar;
o que cada um mede depois disso não mudou.

- `moves.test.js`: CA-80 (a volta do colo ao tapete, soltando no meio; como o dedo agora leva um instante a mais para sair de cima
  dele, a volta começa um pouco depois da metade do caminho, e "na volta ele nunca se afasta de novo" é medido da metade para baixo:
  acima dela a mamãe o estava erguendo para os braços) e CA-89 (nos quatro tamanhos: ida ao colo e volta; a volta
  começa com 72 % do caminho em vez de 80 %, porque a partir de 90 % o passo termina sozinho e o dedo precisa de tempo para voltar).
- `game.test.js`: CA-26 (o lencinho largado no meio: o passo fica onde parou e segue dali), CA-53 (paninho solto no meio volta; mamadeira solta no meio e toque no paninho na volta) e CA-56 (ao ombro, solto
  no meio: volta ao começo, ainda no colo).

## Fora desta versão

O botão da engrenagem (medidor de velocidade) na primeira tela, que o dono confundiu com um sol: pergunta feita a ele, sem resposta
ainda. Sons. Vibração ao aceitar.

## Histórico

- 30/Dez/2026: ficha escrita a partir do pedido do dono.
