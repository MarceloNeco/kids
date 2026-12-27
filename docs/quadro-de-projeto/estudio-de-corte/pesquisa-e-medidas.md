# Estúdio de Corte · pesquisa e medidas depois do recado

Escrito em 27/Dez/2026. Continua a lista "O que falta pesquisar" (seção 6) do recado
`frentes/recados/2026-12-27-benchmark-peluqueria.md`. O recado inteiro, com os anexos A, B e C, continua valendo como
fonte: não foi copiado para cá.

Como ler: **VISTO** = lido num resumo de busca da página indicada. **MEDI** = medido aqui. **NÃO FEITO** = continua em aberto.

## 1. Os nove pontos que faltavam

| Nº | O que faltava | Situação | O que achei |
|---|---|---|---|
| 1 | Jogar de verdade Hair Studio, Hair Stylist Live e Diva Hair Salon | **NÃO FEITO** | Os sites de jogos não abrem deste ambiente. Pela busca (VISTO): o Hair Studio é da PrimeDigital e a descrição diz que cada mecha responde a cortar, pentear, lavar, secar, cachear, alisar, tingir e crescer; tem o modo de imitar a foto da cliente, com moedas e reforma do salão. Só jogando se sabe se a mecha fica onde solta. O melhor jeito é o dono jogar cinco minutos de cada no celular e contar o que achou |
| 2 | Poki: Funny Angie Haircut, Vortella's Dress Up e Beauty Salon | Parte | Funny Angie Haircut (VISTO): gata, tesoura, modelador de cachos, secador e spray mágico, cores e roupas; é de escolher e tocar. Os outros dois não vieram na busca |
| 3 | My Glam Hair Salon, Dream Animal Hair Salon, Friv, Y8, GirlsGoGames | Parte | My Glam Hair Salon (VISTO, página do Playgama): 15 clientes, estrelas e moedas que liberam salões, 20 troféus. Animal Hair Salon (VISTO): cortar, pintar, modelar e enfeitar. Nenhum fala de tipos de cabelo. Friv, Y8 e GirlsGoGames: NÃO FEITO |
| 4 | Notas do Android | Parte | Toca Boca Hair Salon 4 no Google Play (VISTO, em cópias de terceiros): nota perto de 3,7 com cerca de 170 mil avaliações, marcado com anúncios e compras dentro do app. A página da loja em si não abre daqui |
| 5 | Velocidade real em celular barato, iPhone e Fire | **NÃO FEITO** em aparelho real | Medi o desenho nesta máquina (seção 2). Em aparelho de verdade só com a prova do cabelo na mão do dono |
| 6 | Som dos jogos | **NÃO FEITO** | Precisa ouvir jogando |
| 7 | Preço atual do Higgsfield | Feito | Página oficial de preços (VISTO, atualizada em 15/Dez/2026): imagem do modelo próprio custa 0,5 crédito; outro modelo de imagem custa de 1 a 5 créditos conforme a qualidade. Bate com o histórico do frentes (0,75 por imagem). Uma prancha com 4 opções ficaria entre 2 e 20 créditos. Confirmar com a frente Pixel na hora, porque varia por modelo |
| 8 | Crespo e "pezinho" vistos por quem entende | **NÃO FEITO** | Depende de pessoa. Fica para a prova parada do crespo |
| 9 | Licenças do código citado no anexo C | Não se aplica hoje | A proposta é não copiar código de terceiros. Se algum dia copiar, o arquivo de licença é lido antes |

Referência nova do dono (27/Dez): **Reface**. É um aplicativo que troca o cabelo numa foto da pessoa, com inteligência
artificial (VISTO, páginas da loja da Apple). Pede foto de rosto, o que não combina com jogo de criança. Fica a ideia:
experimentar cortes prontos com um toque e ver o antes e o depois, no personagem desenhado.

Custo de gerar uma imagem nesta conta (ElevenLabs), só a estimativa, sem gerar nada (MEDI): cerca de 190 créditos por
imagem. Sobram 6.094 créditos no mês. O Higgsfield não está ligado a esta conta: mora com a frente Pixel.

## 2. Medida do desenho do cabelo (MEDI)

O recado diz que não conseguiu medir o desenho. Medi aqui com uma página de teste que fica fora do repositório.

**Como:** navegador desta máquina, que não tem placa de vídeo, com o processador freado 4 vezes para imitar aparelho
fraco. É um pior caso. Não é um celular.

| Cabelo | Redesenhar tudo a cada quadro | Redesenhar só a faixa da ferramenta | Tudo em desenho vetorial |
|---|---|---|---|
| Liso, 400 mechas | 200 ms por quadro | 33 ms | 33 ms |
| Cacheado, 400 mechas | 217 ms | 33 ms | 50 ms |
| Crespo, 900 traços | 383 ms | 83 ms | 83 ms |
| Crespo, 2.400 traços | 950 ms | 167 ms | 333 ms |
| Parado | 17 ms | 17 ms | 17 ms |

Fluido é 17 ms por quadro. Aceitável em aparelho fraco é 33 ms.

**O que isso ensina:**

1. O que custa é pintar, não fazer conta. A conta ficou sempre abaixo de 20 ms mesmo no pior caso.
2. Redesenhar o cabelo inteiro a cada quadro não serve. O cabelo parado vira imagem pronta e só a faixa mexida é
   redesenhada.
3. Parado não custa nada. Inclinar a cabeça movendo a imagem pronta é de graça.
4. Crespo com milhares de traços finos é o caso caro. Confirma o recado: poucas mechas grossas com tufos carimbados,
   com teto na quantidade.
5. Os números de partida do recado (140 a 180 mechas no aparelho normal, 50 a 80 no fraco) ficam dentro do que esta
   medida aguenta.

**O que esta medida não prova:** que roda fluido num celular de verdade, no iPhone ou no Fire. Isso só a prova do cabelo
no aparelho responde.
