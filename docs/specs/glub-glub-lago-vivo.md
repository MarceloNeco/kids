# GLUB GLUB 0.4.0: lago vivo (Pacote 3 de 3)

Pedido do dono, 24/Dez/2026: "Pode fazer todos pacotes inteiros e publicar". Antes, 23/Dez/2026: "Eles se mexem pouco e os movimentos NÃO são
suaves" e "Os desenhos estão bonitos". A arte continua a mesma; muda o movimento.

## O que muda

- RN-1 **Cada bicho nada do seu jeito.** O próprio desenho entorta pela malha do `molejo.js` (nada é recortado): peixe bate o rabo e a cabeça
  quase não mexe; tubarão, devagar e com força; baleia, orca, morsa e sereia batem o rabo para cima e para baixo; tartaruga rema;
  água-viva abre e fecha, com os fios atrasados; polvo e lula ondulam os braços; cavalo-marinho enrola o rabo; caranguejo e lagosta mexem as
  patas e as garras. Garrafa, baú, bota e lixo não nadam.
- RN-2 **Suave**: 24 quadros por ciclo em vez de 16, e o último emenda no primeiro. Sem WebGL e no modo leve (tablet simples), como na 0.3.0.
- RN-3 **Vira de frente aos poucos**: mudar de direção leva 0,3 s, sem o pulo de espelho.
- RN-4 **Foge do anzol**: quando o anzol passa rente e não pega, o bicho dá uma arrancada de 0,8 s para o outro lado. Só depois que o anzol passou:
  quem mirou certo não perde o lance. Os grandes aceleram na própria pista, sem dar meia-volta. Tesouros, lixo e bichos das rodadas especiais não fogem.
- RN-5 **Fundo organizado**: os bichos grandes (12 pontos ou mais) nadam em pistas, um atrás do outro, cada pista para um lado. Em pé são três pistas,
  deitado são duas mais afastadas. Quem alcança o da frente diminui o passo. A quantidade de bichos e os pontos não mudam.
- RN-6 **Água que responde**: o anzol entrando faz uma onda na superfície; o bicho saindo faz uma maior, conforme o peso, com gotas. A onda se espalha e some
  em até 2 s. Com "reduzir movimento" ligado no aparelho, não há onda.
- RN-7 **Limpeza**: saem as sobras de fundo de 11 desenhos (tilápia, caranguejo, lanterna, lata, baú, gigante, sereia, orca, baleia, lagosta e
  peixe-palhaço): riscos, manchas e respingos que não são do bicho. Sai também o logotipo de um refrigerante que apareceu na latinha.
- RN-8 **Balanço em pé**: com as pistas novas, o anzol balança até onde a linha chega a 66 % da fundura (era 60 %), para os lances na borda
  continuarem em no máximo 12 %.

## Critérios de aceite

- CA-1 Dado um peixe, quando o ciclo roda, então a ponta do rabo anda pelo menos 5 % do comprimento e a boca no máximo 2,5 %.
- CA-2 Dado qualquer bicho que nada, quando o ciclo roda, então alguma borda dele anda pelo menos 2,5 % do comprimento, nada é cortado na
  borda do quadro, e entre um quadro e o seguinte (inclusive do último para o primeiro) ela nunca anda mais que um quinto do total mais 1 ponto.
- CA-3 Dado um bicho que troca de lado, então a virada passa por pelo menos 4 posições no meio do caminho e termina em até 0,5 s.
- CA-4 Dado o anzol passando ao lado de um peixe sem pegar, então ele acelera para longe e volta ao passo normal; dado o anzol na direção
  certa, então o peixe é pescado como antes.
- CA-5 Dadas 30 partidas em cada nível, em pé, deitado e no tablet, então os bichos grandes se cobrem entre si (mais de um quarto do menor) em no máximo 4 %
  do tempo.
- CA-6 Dado o anzol entrando na água, então a superfície sobe e desce perto dele e volta ao normal em até 2 s; o bicho pesado saindo faz onda maior.
- CA-7 Dado "reduzir movimento", então não há onda e a virada é direta.
- CA-8 Dada a tela cheia de bichos, então o desenho de um quadro não fica mais que 15 % mais lento que na 0.3.0, medido no mesmo computador.
- CA-10 (0.4.1) Dada uma sequência de acertos, então o aviso "🔥 7 seguidos! +5" aparece inteiro dentro da água, sem passar atrás do botão de
  música nem em cima do Juca e da Lili, em pé e deitado.
- CA-9 A dupla online continua igual: nenhum campo novo na foto do lago.

## Quem vê o quê e desempenho

Site aberto, sem login; nada novo é guardado. A malha só roda ao montar a tira de cada bicho, um quadro de cada vez, no orçamento de 6 ms
por quadro que já existe; depois disso continua uma cópia de imagem por bicho. O quadro ficou mais estreito para compensar os 8 a mais, e a tira é
montada em até 380 pontos por quadro: a do gigante pesa 26 MB, e sem o limite chegaria a 104 MB num tablet. Medido em 24/Dez/2026, sem placa de
vídeo, já com as tiras prontas: em pé 43,1 → 43,4 ms, deitado 40,3 → 42,0 ms, tablet 74,1 → 72,2 ms por quadro; enquanto as tiras são montadas, nos
primeiros segundos, cerca de 8 ms a mais.

## Fora desta versão

Bichos novos, novos lugares, som novo e mudança de pontos.

## Histórico

- 24/Dez/2026: ficha criada.
- 24/Dez/2026 (0.4.0): feita. RN-7 ficou maior que o combinado, RN-8 entrou. Bichos grandes um em cima do outro, em pé no fácil: de 26,7 % do
  tempo para menos de 4 %. Os pontos por partida ficaram iguais aos da 0.3.0, então as estrelas não mudaram.
- 24/Dez/2026 (0.4.1): CA-10, o aviso da sequência saía por trás do botão de música em pé e por cima do chapéu do Juca (visto no vídeo da entrega).
