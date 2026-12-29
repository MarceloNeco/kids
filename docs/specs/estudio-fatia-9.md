# Peluqueria, cortar cabelo — fatia 9: a água escorre pelo cabelo até o ralo

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #51.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 11, item 14; página 3, acréscimo de 28/Dez/2026, noite).
Muda a pia da fatia 7 (`docs/specs/estudio-fatia-7.md`), que previa "afinar o movimento pelo vídeo de exemplo que o
dono vai trazer". O dono trouxe o vídeo em 28/Dez/2026 (10 s, feito por ele em outra ferramenta; mostra uma pessoa,
por isso fica só descrito em palavras): a água é um leque de fios finos, claros e compridos, que corre no sentido do
cabelo até as pontas; por onde ela passou o cabelo fica mais escuro; nas pontas há respingos e gotas indo para o
ralo. Pedido dele no mesmo dia: "um movimento natural da água batendo no cabelo". Sem pintura nova, sem crédito.

## 1. O que é

Hoje a água molha só o círculo onde bate. Agora, quando a água bate no cabelo, ela **escorre**: fios finos e claros
correm do ponto onde ela bate, pelo cabelo, na direção do ralo da pia, até a ponta do cabelo. Por onde escorre, o
cabelo molha (mais devagar do que onde a água bate), a espuma sai e o cabelo se abre um pouco. Na ponta, gotas
azuladas pingam em direção ao ralo.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Ralo | um ponto da pintura da pia de cada cliente (`drain` na linha do cliente): menina 383, 862; menino 380, 856 |
| Caminho | uma curva suave do ponto onde a água bate até o ralo; a água escorre só enquanto há cabelo no caminho e para na ponta dele. Onde a curva direta cruzaria o rosto ou o pano, vale a primeira de 7 curvas, cada uma mais aberta para fora, que não cruza (`BOWS`). Um entalhe do cabelo de até 2 pontos do caminho seguidos (32 pontos) não corta a água (`LEAP`) |
| Tempo | parada no cabelo, a água chega à ponta em até 0,5 s; tirado o dedo (ou saindo do cabelo), os fios somem em até 0,5 s |
| Fios | 7 fios claros que correm, numa faixa de uns 56 pontos de largura junto de onde a água bate e uns 26 na ponta, só por cima do cabelo |
| Molhar e enxaguar no caminho | numa faixa de uns 50 pontos; 35 % da força de onde a água bate no começo do caminho, caindo para 14 % no fim (`flow: 0.35` na ferramenta) |
| Cabelo que se abre | só onde a água bate, como na fatia 7. Ao longo do caminho o cabelo não se mexe (retirado na revisão: quase não se via embaixo dos fios e era o que mais pesava em aparelho lento) |
| Aparelho lento | com o processador 4 vezes mais lento, o programa gasta até 12,5 ms por quadro com a água parada escorrendo; o cabelo refeito por quadro fica abaixo de 60.000 pontos de área (o caminho inteiro tem uns 110.000) |
| Gotas | saem da ponta do cabelo em direção ao ralo enquanto a água chega à ponta; somem em menos de 1 s |

## 4. Regras

- **RN-1. A água escorre.** Com a água batendo no cabelo, fios claros correm dali até a ponta do cabelo, no caminho
  do ralo. O caminho acompanha o dedo. Água fora do cabelo (rosto, pano, pia) não escorre.
- **RN-2. Só por cima do cabelo.** Os fios não aparecem sobre o rosto, o pano, a capa ou a louça.
- **RN-3. Some sozinha.** Tirado o dedo, ou com a água fora do cabelo, os fios somem em até 0,5 s; depois disso a
  tela não redesenha mais.
- **RN-4. Molha por onde escorre.** O cabelo no caminho molha, mais devagar do que onde a água bate, e menos quanto
  mais longe. Parada meio segundo, a água ainda não molhou o cabelo que está embaixo do dedo. Fora do caminho e de
  onde a água bate, nada molha.
- **RN-5. Enxágua por onde escorre.** Com espuma, a água que escorre leva a espuma do caminho, do mesmo jeito mais
  devagar. Fora do caminho a espuma fica.
- **RN-6. O cabelo se abre só onde a água bate.** Ao longo do caminho o cabelo fica no lugar (na primeira versão
  desta ficha ele se afastava um pouco ao lado dos fios; saiu na revisão, ver o histórico). Para quem pediu menos
  movimento no aparelho, o cabelo não se mexe e não há gotas; a água escorre e molha igual.
- **RN-7. Gotas na ponta.** Quando a água chega à ponta do cabelo, gotas azuladas saem dali em direção ao ralo, por
  cima da louça.
- **RN-8. Nada nomeado no motor.** O ralo está na linha do cliente (`drain`) e quanto a água escorre está na linha da
  ferramenta (`flow`) em `clients.js`. Cliente sem `drain` ou ferramenta sem `flow`: a pia funciona como na fatia 7.
- **RN-10. Contorna o rosto e o pano.** Junto do rosto e do pano a água não para no pano: segue por fora, pelo
  cabelo do lado, até a ponta. Só onde nenhuma das curvas chega à ponta sem cruzar o rosto (um tufo isolado junto do
  queixo) a água não escorre.
- **RN-11. Leve também em aparelho lento.** O caminho recebe a sua água uma vez a cada poucos quadros, todo no mesmo
  quadro, para o cabelo do caminho não ser refeito inteiro a cada quadro.
- **RN-9. O resto não muda.** Os passos (molhar, espumar, enxaguar), os botões, os sons e a volta para a cadeira são
  os da fatia 7; o Desafio Rápido não muda.

## 5. Desempenho desde o desenho

Sem banco e sem lista que cresce: não se aplica volume de dados. O caminho tem no máximo 30 pontos de conta por
quadro. A tela continua redesenhando só enquanto o dedo está na tela ou algo ainda se mexe. Orçamento: o mesmo da
fatia 7, custo médio do quadro de até 12 ms na máquina de teste, agora medido também com a água escorrendo. Nenhum
arquivo novo no aparelho. Medido na revisão, com o processador 4 vezes mais lento e a água parada no cabelo seco da
menina: antes desta fatia 4,4 a 5,1 ms por quadro; na primeira versão desta fatia 15,5 a 18 ms; agora 8,5 a 9,7 ms
(limite do teste: 12,5). Continua sendo o dobro de antes da fatia: o que sobra é o desenho dos fios e o cabelo do
caminho refeito a cada poucos quadros. Não foi medido em celular de verdade.

## 6. Critérios de aceite

- **CA-18.** Dado o cabelo todo molhado (menina e menino) e a água batendo parada num lado do cabelo, então em até
  1 s a água escorre 100 pontos ou mais; a tela mudou num trecho do caminho que fica longe do chuveirinho e de onde a
  água bate; o trecho está mais claro do que antes. Tirado o dedo, em até 1,5 s esse trecho está como antes e a tela
  não redesenha mais.
- **CA-19.** Dada a água batendo na louça ou no pano, então nada escorre e a tela não muda no caminho até o ralo.
- **CA-20.** Dado o aparelho com menos movimento (sem gotas) e a água escorrendo até a ponta do cabelo do menino,
  então a louça entre a ponta e o ralo não muda (os fios ficam só por cima do cabelo).
- **CA-21.** Dado o cabelo seco e a água parada 1,5 s num lado do cabelo, então o cabelo de um ponto do caminho,
  longe de onde a água bate, está molhado; um ponto à mesma distância, fora do caminho, está seco. Parada 0,5 s no
  meio do cabelo, o cabelo embaixo do dedo ainda não está molhado (CA-4 da fatia 7 continua valendo).
- **CA-22.** Dado o cabelo com espuma e a água parada 1,5 s num lado do cabelo, então num ponto do caminho a espuma
  saiu (no número e na tela) e fora do caminho ela continua.
- **CA-23.** Dado o cabelo todo molhado e a água escorrendo, então o cabelo ao lado dos fios, longe de onde a água
  bate, não mudou de lugar na tela, e o cabelo junto de onde a água bate mudou (mudado na revisão, com a RN-6).
- **CA-24.** Dado o menino com o cabelo todo molhado e a água escorrendo até a ponta, então aparecem gotas na louça
  entre a ponta do cabelo e o ralo; tirado o dedo, em até 1,5 s a louça está como antes.
- **CA-25.** Dado o aparelho com menos movimento, então a água escorre e molha o caminho, e o cabelo não se mexe.
- **CA-26.** Dada a linha do cliente sem `drain`, ou a ferramenta sem `flow`, então nada escorre, a água molha onde
  bate como antes e não há erro.
- **CA-27.** Desempenho: com a água parada escorrendo e com o dedo passando, o custo médio do quadro é de até 12 ms;
  parada, a tela não redesenha.
- **CA-18, os tempos.** Dada a água parada num lado do cabelo (menina e menino), então ela chega à ponta em até
  0,5 s depois do toque e, tirado o dedo, some em até 0,5 s (medido dentro da página).
- **CA-29.** Dada a água batendo no cabelo junto do pano ou do rosto (7 lugares da menina, 2 do menino), então ela
  escorre e a ponta do caminho fica a até 90 pontos do ralo (menina) ou 130 (menino). Dado o dedo indo de fora para
  junto do pano, então a água continua escorrendo 300 pontos ou mais o tempo todo. Dado um lugar do menino onde a
  curva direta cruza um entalhe do cabelo, então a água escorre 10 pontos do caminho ou mais.
- **CA-30.** Dada a água escorrendo de um lado do cabelo e o dedo levado para o outro lado, então o caminho começa
  onde a água bate agora e está todo do lado novo.
- **CA-31.** Dado o processador 4 vezes mais lento e a água parada no cabelo seco e depois na espuma, então o
  programa gasta até 12,5 ms por quadro, e o cabelo refeito por quadro fica abaixo de 60.000 pontos de área.
- **CA-28.** Os testes da fatia 7 (`estudio-pia`, CA-1 a CA-17) continuam passando. Um só mudou de medida, sem mudar
  o que confere: o CA-4 lia "o chuveirinho some com o dedo" numa caixa que fica no caminho da água até o ralo, onde
  agora o cabelo molha; passou a ler nas duas bordas da mesma caixa, fora do caminho, onde o chuveirinho também
  aparece. Nenhum erro na página e nada pedido de fora, em todos os testes.

## 7. Fora desta versão

Cabelo molhado que perde volume (a silhueta estreita, como no vídeo): pede a pintura da pia sem o cabelo por baixo,
que hoje não existe. Respingos brancos onde a água bate direto na louça. Chuveirinho virado para baixo, com a água
descendo da cabeça para as pontas, como no vídeo (o dono pediu o dedo na base do chuveirinho, com o desenho acima do
dedo). Mechas desenhadas no cabelo molhado. Som próprio de água escorrendo (o áudio é do SonarONE). Cabelo que se
abre ao longo do caminho da água (saiu na revisão; volta só com um jeito leve de desenhar). Água escorrendo de quem
bate na beirada de fora do cabelo do menino, onde a curva sai logo do cabelo.

## 8. Histórico

- 28/Dez/2026: ficha escrita, a partir do vídeo de exemplo do dono (28/Dez/2026).
- 28/Dez/2026, noite: código e testes verdes. Vistas de perto as fotos da tela, três acertos antes de publicar, cada um
  com a sua guarda: os pontos do caminho se sobrepõem e molhavam umas três vezes mais rápido do que o número diz
  (`THIN`; CA-21 mede o tempo de cada lugar); a água do caminho é pouca por quadro e não aparecia inteira numa folha de
  256 níveis (`FAINT`: pinta de tempos em tempos a água desses quadros); o enxágue do caminho fazia uma chuva de
  respingos brancos na louça (CA-22). Fios mais largos (de 40 e 20 para 56 e 26 pontos, 7 fios). O CA-4 da fatia 7
  mudou de medida (CA-28). 17 erros plantados, um de cada vez, numa cópia à parte: todos pegos (um escapou na primeira
  vez e mostrou que "fora do caminho" era medido longe demais; agora é medido a 50 pontos do caminho).
- 29/Dez/2026, madrugada: revisão independente, uma vez, "pode publicar": 4 achados, todos reproduzidos, cada um com
  o seu teste antes do conserto. (1) Médio: junto do pano e do rosto da menina a água parava no pano e as gotas saíam
  dali, porque a curva até o ralo cruzava o rosto e o caminho acabava no primeiro ponto sem cabelo; agora o caminho é a
  primeira de 7 curvas que não cruza o rosto, e um entalhe curto não corta a água (RN-10, CA-29). (2) Médio: em
  aparelho lento a pia ficou bem menos fluida; causa medida: cada ponto do caminho molhava num quadro diferente e o
  cabelo do caminho inteiro era refeito em todo quadro, e o cabelo que se abria ao longo do caminho redesenhava uma
  faixa larga; agora o caminho recebe a água todo no mesmo quadro, a cada poucos quadros, e o cabelo se abre só onde a
  água bate (RN-6 mudada, RN-11, CA-23 mudado, CA-31). (3) Baixo: "o caminho acompanha o dedo" não tinha teste (CA-30).
  (4) Baixo: os tempos de 0,5 s quase não tinham teste (CA-18, os tempos). Erros plantados de novo, com os novos: 23,
  todos pegos. Três escaparam na primeira vez e apertaram os testes: a chuva de respingos, que agora vem em rajadas, é
  lida em 20 fotos com limite menor (CA-22); o quadro pesado é plantado como 20 ms de trabalho por quadro (CA-27); o
  cabelo que se abre onde a água bate é guardado pelo CA-6 da fatia 7, não pelo CA-23.
