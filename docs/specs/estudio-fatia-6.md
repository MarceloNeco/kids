# Peluqueria, cortar cabelo — fatia 6: antes e depois na revelação

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #46.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 9, item 6: "antes e depois"; página 3, seção 4).
Pedido do dono (28/Dez/2026): "depois que você corta o cabelo, e aí? Tipo, você dá um Vzinho lá, verdinho, e acabou? É só
isso?"; "todos os instrumentos de um cabeleireiro". Esta fatia não precisa de pintura nova nem de crédito.

## 1. O que é

1. **Retrato da chegada.** Quando o cliente se senta, o jogo guarda um retrato pequeno dele como chegou (descabelado).
2. **Antes e depois.** Ao tocar em Pronto, o retrato aparece num canto da tela, como uma foto presa com fita, ao lado do
   cliente pronto e sorrindo. A criança vê o que ela fez.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. O retrato vale enquanto o cliente está na cadeira: nada é guardado no
aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Retrato | uma folha de 260 × 350 pontos, feita uma vez, quando o cliente se senta; mostra cabeça e ombros: o pedaço da pintura que começa em (197, 60) e tem 646 × 870 pontos |
| Tamanho na tela | de 72 a 150 pontos de largura, conforme a tela |
| Entrada | 0,4 s, com um pulinho; sem movimento para quem pediu menos movimento |

## 4. Regras

- **RN-1. Quando é feito.** O retrato é feito quando o cliente se senta, com o cabelo como chegou. Cortar, pentear,
  pintar, molhar ou desfazer não muda o retrato.
- **RN-2. Onde aparece.** Só na revelação. No salão e na escolha do cliente ele não aparece.
- **RN-3. Lugar.** Inteiro dentro da tela, sem cobrir o rosto do cliente, os botões de baixo nem a faixa dos botões de
  cima, em celular em pé e deitado.
- **RN-4. De quem é.** O retrato é sempre do cliente que está na cadeira. "Cortar mais" e Pronto de novo mostram o mesmo
  retrato. Outro cliente, outro retrato; o mesmo cliente que se senta de novo, retrato novo da nova chegada.
- **RN-5. Sem leitura.** O retrato não tem texto. Para leitor de tela ele tem nome em português, inglês e espanhol.
- **RN-6. O resto não muda.** Nenhuma ferramenta, som ou tela de hoje muda.

## 5. Critérios de aceite

- **CA-1.** Dado um cliente que chegou descabelado, Quando arrumo o cabelo e toco em Pronto, Então o retrato está à
  vista e, nos pontos onde o cabelo bagunçado da chegada passava do cabelo arrumado, o retrato tem cabelo (ao menos 90 %
  desses pontos).
- **CA-2.** Dado o salão ou a escolha do cliente, Então o retrato não está à vista.
- **CA-3.** Dada a revelação, em quatro tamanhos de tela (320 × 568, 360 × 640, 390 × 844, 844 × 390), Então o retrato
  está inteiro dentro da tela, tem ao menos 72 pontos de largura, e não encosta no rosto do cliente, nos botões de baixo
  nem na faixa dos botões de cima.
- **CA-4.** Dado o retrato na revelação, Quando toco em "Cortar mais", corto cabelo e toco em Pronto de novo, Então o
  retrato é o mesmo, ponto a ponto.
- **CA-5.** Dado que terminei a menina, Quando escolho o menino e chego à revelação dele, Então o retrato é outro, e tem
  o cabelo da chegada do menino (como em CA-1).
- **CA-6.** O retrato tem nome para leitor de tela em português, inglês e espanhol, e é uma imagem (não um botão).
- **CA-7.** Dado um aparelho que pediu menos movimento, Quando chego à revelação, Então o retrato já está no lugar, sem
  animação.
- **CA-8.** Dado um cliente que acabou de se sentar, Então o retrato é o cliente da chegada inteiro, cada camada no seu
  lugar (cabelo de trás, corpo com o rosto, cabelo da frente e a bagunça): comparado ponto a ponto com as camadas do
  palco no mesmo pedaço da pintura, no máximo 2 % dos pontos diferem. Menina e menino. (Revisão independente, achado 2:
  um retrato sem rosto, ou com o corpo fora do lugar, passava.)
- **CA-9.** Dado um celular deitado com o recorte da câmera à esquerda (área segura de 47 pontos), Quando chego à
  revelação, Então o retrato começa depois do recorte, está inteiro na tela e fora do rosto. (Achado 3.)

## 6. Como é feito

- `hair.js`: `shot(canvas)` desenha numa folha pequena o cliente como está: cabelo de trás, corpo, cabelo da frente e a
  bagunça, na ordem da tela.
- `studio.js`: chama `shot` em `sit`, depois de o cabelo ser posto como chegou. Não cita cliente nem ferramenta.
- `index.html`: `#before`, com a folha dentro; `studio.css`: lugar, moldura, fita, entrada.

## 7. Desempenho desde o desenho

Quatro desenhos numa folha de 260 × 350, uma vez por cliente que se senta, fora de qualquer gesto. Nada a cada quadro.
Sem teste de tempo: o custo não cresce com o uso.

## 8. Fora desta versão

Galeria dos cortes feitos, guardar ou compartilhar a foto, ver o cliente de lado e de trás (pede pinturas novas, com o
"pode" do dono para os créditos), estrelas ou pontos, modo Pedido.

## 9. Testes

`peluqueria/teste/estudio-antes.test.js` (CA-1 a CA-7) e as listas de `estudio-arquivos.test.js`.

## 10. Histórico

- 28/Dez/2026: ficha escrita.
- 28/Dez/2026, 0.15.0: construída. Os testes entraram vermelhos em commit próprio (6 de 7 falhavam). Olhando as fotos
  da tela, o retrato do corpo inteiro ficava pequeno demais para se ver a bagunça: passou a mostrar cabeça e ombros
  (o pedaço da pintura está nos números).
- 28/Dez/2026, revisão independente (uma rodada): dois achados desta ficha, cada um com teste antes do conserto. O
  teste do retrato não percebia um retrato sem rosto (CA-8, que reprova os dois erros plantados pelo revisor). Num
  celular deitado com recorte de câmera o retrato ficava em parte embaixo do recorte (CA-9, vermelho: começava em 2
  com recorte de 47); a esquerda agora respeita a área segura. O retrato desceu 6 pontos para a fita não passar por
  trás da barra de Início e Saída.
