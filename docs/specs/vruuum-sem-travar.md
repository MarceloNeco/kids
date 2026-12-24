# Vruuum!: sem travar no celular e menu sem nada por cima

Pedido do dono (24/Dez/2026), com um print do menu no celular: "Vrum 2 tá travando". Pendência #124.

## 1. O que foi medido (com o processador 4 vezes mais lento)
| Causa | Medida |
|---|---|
| Cada "Recomeçar" ligava mais um laço de desenho sem desligar o anterior (Vruuum! e 2.0) | 1, 2, 3 e 4 desenhos por quadro depois de 0, 1, 2 e 3 recomeços |
| As imagens dos cenários (2048 pontos de largura) eram descompactadas na linha principal, todas juntas | tela parada 1,15 s ao tocar em Correr e 0,35 s ou mais ao trocar de mundo |
| Entrar no menu e já largar (menos de 0,4 s) deixava a demonstração viva junto com a corrida | o mundo inteiro refeito a cada quadro |
| Celular com letra grande (tela de 320 pontos): menu nunca testado nesse tamanho | título em cima do 🔊, 📒 em cima das opções, "Fantasma" fora do botão |

## 2. Regras
- RN-1: só existe um laço de desenho da corrida e um da demonstração, nunca os dois juntos.
- RN-2: imagem grande de cenário chega ao chip gráfico já descompactada fora da linha principal, uma por vez.
- RN-3: no menu, em pé, de 320 pontos de largura para cima, nada cobre botão ou texto e nenhum texto sai do seu botão, em PT, EN e ES.
- RN-4: as imagens e o visual do 3D não mudam.

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | uma corrida | recomeço 3 vezes pela pausa | continua 1 desenho por quadro, no Vruuum! e no 2.0 |
| CA-2 | a apresentação | entro e a corrida começa antes de o menu abrir | a corrida continua na tela e a demonstração não roda |
| CA-3 | os cenários chegando | conto o que vai para o chip gráfico | nenhuma imagem ainda compactada e nunca duas grandes na mesma tarefa |
| CA-4 | telas de 320×617, 360×692 e 412×780, nas 3 línguas | abro o menu | título, barra, botões do alto e 📒 não se cobrem nem cobrem as opções; todo texto cabe no botão |

## 4. Desempenho
Meta com o processador 4 vezes mais lento: nenhuma parada acima de 0,4 s na largada nem de 0,1 s na troca de mundo.

## 5. Fora desta versão
Medir no aparelho de verdade (só o dono consegue) e diminuir as imagens.

## 6. Histórico
- 24/Dez/2026: ficha criada.
- 24/Dez/2026: publicada na 2.7.1 (Vruuum! 1.44.9, estante 176). Medido depois, com o processador 4 vezes mais lento: 0,30 s na largada (era 1,15) e até 0,08 s ao trocar de mundo (era 0,35); 1 desenho por quadro depois de 3 recomeços (eram 4).
