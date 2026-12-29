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
| Caminho | uma curva suave do ponto onde a água bate até o ralo; a água escorre só enquanto há cabelo no caminho e para na ponta dele |
| Tempo | parada no cabelo, a água chega à ponta em até 0,5 s; tirado o dedo (ou saindo do cabelo), os fios somem em até 0,5 s |
| Fios | 7 fios claros que correm, numa faixa de uns 56 pontos de largura junto de onde a água bate e uns 26 na ponta, só por cima do cabelo |
| Molhar e enxaguar no caminho | numa faixa de uns 50 pontos; 35 % da força de onde a água bate no começo do caminho, caindo para 14 % no fim (`flow: 0.35` na ferramenta) |
| Cabelo que se abre no caminho | até 30 % do que se afasta onde a água bate (uns 6 pontos), e volta como o resto |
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
- **RN-6. O cabelo se abre no caminho.** Ao lado dos fios o cabelo se afasta um pouco e volta quando a água para.
  Para quem pediu menos movimento no aparelho, o cabelo não se mexe e não há gotas; a água escorre e molha igual.
- **RN-7. Gotas na ponta.** Quando a água chega à ponta do cabelo, gotas azuladas saem dali em direção ao ralo, por
  cima da louça.
- **RN-8. Nada nomeado no motor.** O ralo está na linha do cliente (`drain`) e quanto a água escorre está na linha da
  ferramenta (`flow`) em `clients.js`. Cliente sem `drain` ou ferramenta sem `flow`: a pia funciona como na fatia 7.
- **RN-9. O resto não muda.** Os passos (molhar, espumar, enxaguar), os botões, os sons e a volta para a cadeira são
  os da fatia 7; o Desafio Rápido não muda.

## 5. Desempenho desde o desenho

Sem banco e sem lista que cresce: não se aplica volume de dados. O caminho tem no máximo 30 pontos de conta por
quadro. A tela continua redesenhando só enquanto o dedo está na tela ou algo ainda se mexe. Orçamento: o mesmo da
fatia 7, custo médio do quadro de até 12 ms na máquina de teste, agora medido também com a água escorrendo. Nenhum
arquivo novo no aparelho.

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
  bate, mudou de lugar na tela; 1,5 s depois de tirar o dedo voltou.
- **CA-24.** Dado o menino com o cabelo todo molhado e a água escorrendo até a ponta, então aparecem gotas na louça
  entre a ponta do cabelo e o ralo; tirado o dedo, em até 1,5 s a louça está como antes.
- **CA-25.** Dado o aparelho com menos movimento, então a água escorre e molha o caminho, e o cabelo não se mexe.
- **CA-26.** Dada a linha do cliente sem `drain`, ou a ferramenta sem `flow`, então nada escorre, a água molha onde
  bate como antes e não há erro.
- **CA-27.** Desempenho: com a água parada escorrendo e com o dedo passando, o custo médio do quadro é de até 12 ms;
  parada, a tela não redesenha.
- **CA-28.** Os testes da fatia 7 (`estudio-pia`, CA-1 a CA-17) continuam passando. Um só mudou de medida, sem mudar
  o que confere: o CA-4 lia "o chuveirinho some com o dedo" numa caixa que fica no caminho da água até o ralo, onde
  agora o cabelo molha; passou a ler nas duas bordas da mesma caixa, fora do caminho, onde o chuveirinho também
  aparece. Nenhum erro na página e nada pedido de fora, em todos os testes.

## 7. Fora desta versão

Cabelo molhado que perde volume (a silhueta estreita, como no vídeo): pede a pintura da pia sem o cabelo por baixo,
que hoje não existe. Respingos brancos onde a água bate direto na louça. Chuveirinho virado para baixo, com a água
descendo da cabeça para as pontas, como no vídeo (o dono pediu o dedo na base do chuveirinho, com o desenho acima do
dedo). Mechas desenhadas no cabelo molhado. Som próprio de água escorrendo (o áudio é do SonarONE).

## 8. Histórico

- 28/Dez/2026: ficha escrita, a partir do vídeo de exemplo do dono (28/Dez/2026).
- 28/Dez/2026, noite: código e testes verdes. Vistas de perto as fotos da tela, três acertos antes de publicar, cada um
  com a sua guarda: os pontos do caminho se sobrepõem e molhavam umas três vezes mais rápido do que o número diz
  (`THIN`; CA-21 mede o tempo de cada lugar); a água do caminho é pouca por quadro e não aparecia inteira numa folha de
  256 níveis (`FAINT`: pinta de tempos em tempos a água desses quadros); o enxágue do caminho fazia uma chuva de
  respingos brancos na louça (CA-22). Fios mais largos (de 40 e 20 para 56 e 26 pontos, 7 fios). O CA-4 da fatia 7
  mudou de medida (CA-28). 17 erros plantados, um de cada vez, numa cópia à parte: todos pegos (um escapou na primeira
  vez e mostrou que "fora do caminho" era medido longe demais; agora é medido a 50 pontos do caminho).
