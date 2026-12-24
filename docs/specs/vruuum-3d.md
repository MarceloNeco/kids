# Ficha: Vruuum! 2.0, a corrida em 3D de verdade

App: kids (Bolinho de Chuva) · Unidade: `vruuum-3d/` (jogo novo ao lado do Vruuum!) · Versão base: Vruuum! 1.44.0 ·
Estado: pedida pelo dono (16 e 19/Nov/2026, raiz #62 e #68; "pode fazer todas as fases", 23/Dez/2026) · Teste: `vruuum-3d/teste/`

## 1. Para que serve
O Vruuum! de hoje desenha a corrida em papel plano que imita profundidade. O **Vruuum! 2.0** é a mesma corrida com o mundo em 3D de verdade:
estrada, morros, curvas, túneis, looping, paredões e veículos com volume, luz do sol e sombra. O de hoje **continua igual** e no mesmo lugar.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | É um jogo novo, com pasta, cartão, ícone, interruptor e gaveta próprios, logo ao lado do Vruuum!; o de hoje não muda | 🟢 | dono (#68) |
| RN-2 | Mesmas regras da corrida (`vruuum/motor.js` e `pista.js`), menus, músicas, duelo e TV: uma cópia só dos arquivos no aparelho; só o desenho do mundo é outro | 🟢 | dono ("recursos compartilhados, uma cópia só") |
| RN-3 | Nome, foto, carro e recordes são os mesmos nos dois jogos | 🟡 | proposta (a criança não refaz a garagem) |
| RN-4 | Todos os 37 veículos e todos os 11 mundos existem em 3D | 🟢 | não perder o que já existe |
| RN-5 | Veículo montado por partes passa no teste de alinhamento: inteiro, no chão, no eixo | 🟢 | dono (22/Nov/2026) |
| RN-6 | Aparelho sem 3D (ou TV antiga) joga do mesmo jeito, com o desenho do Vruuum! de hoje | 🟡 | proposta (TV LG de 2021) |
| RN-7 | Aparelho lento perde primeiro as sombras, depois nitidez e distância; nunca a jogabilidade | 🟡 | proposta |
| RN-8 | O Three.js vem só do motor-pixel, uma vez no aparelho | 🟢 | regra da casa |
| RN-9 | Quem está no Vruuum! e quem está no 2.0 podem correr um contra o outro | 🟡 | consequência de RN-2 |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | um aparelho com 3D | abro e corro | o mundo é desenhado em 3D atrás do placar, sem erro |
| CA-2 | cada um dos 11 mundos, de dia e de noite | corro nele | a imagem tem estrada, chão e enfeites (não é tela lisa) |
| CA-3 | cada um dos 37 veículos | monto em 3D | tem volume, encosta no chão, fica no eixo e tem o tamanho certo |
| CA-4 | um aparelho sem 3D | abro e corro | a corrida acontece com o desenho de hoje |
| CA-5 | corrida cheia (1 e 2 jogadores) | meço um quadro | até 220 desenhos e 260 mil triângulos por vista |
| CA-6 | qualquer pista | monto o caminho | é contínuo, sem salto, e o looping fecha a volta inteira |
| CA-7 | o Vruuum! de hoje | abro e corro | não pede nenhum arquivo do 2.0 nem do Three.js |
| CA-8 | a página do 2.0 | comparo com a do Vruuum! | é a gerada pela ferramenta, e a gaveta tem todos os arquivos e a impressão digital certa |
| CA-9 | dois jogadores, quem voa, looping, túnel e rio | corro | as cenas desenham sem erro |
| CA-10 | aparelho lento | os quadros demoram | os detalhes diminuem em passos e não voltam |
| CA-11 | um aparelho que só desenha 3D pelo processador, sem placa de vídeo | abro e corro | a corrida usa o desenho de hoje e responde na hora |
| CA-12 | um aparelho lento demais até com o mínimo de detalhes | corro | no meio da corrida o jogo volta sozinho ao desenho de hoje, sem erro |

## 4. Desempenho desde o desenho
Meta: 30 quadros por segundo ou mais num celular médio. A pista (até 6 mil pedaços) é montada em blocos de cerca de 40 pedaços, só perto da
câmera (até 240 pedaços à frente; 110 com dois jogadores), e cada bloco é um desenho só. As curvas são feitas na placa de vídeo, por uma tabela
pequena (320 posições) refeita a cada quadro. Enfeites, coisas da pista e brilhos vão juntos num desenho só. Cada veículo tem até 8 desenhos; os
rivais refazem a pose aos poucos, os mais perto primeiro. Sombra: a do próprio veículo, achatada no chão. Sem efeitos de tela cheia.
O placar continua no papel 2D por cima. Peso novo no aparelho: menos de 150 KB (mais o Three.js, que é compartilhado, se ainda não estiver lá).

## 5. Fora desta versão
Modelos 3D dos enfeites (são as fotos dos modelos do estúdio, sempre de frente para a câmera), pódio e entrada em 3D, baixar em arquivo único.

## 6. Histórico
- 23/Dez/2026: ficha criada.
- 23/Dez/2026: 2.0.0 feita. O teste foi corrigido em três pontos em que ele errava contra a referência (o desenho de hoje): a cor do rival
  dá a volta na lista de cores, e a largura mínima do cavalo e do dinossauro é 0,3 (a moldura deles guarda lugar para o rabo e as pernas); e o
  eixo e o chão são medidos num ciclo inteiro de movimento, com o mesmo limite (a placa de PARE do ônibus abre, o patinador chuta uma perna
  de cada vez, a bola transparente dá pulinhos).
  Medido: 13 a 34 desenhos e até 93 mil triângulos por vista. O programa gasta por quadro 4,6 a 6,6 ms num computador (o desenho de antes: 4,2 a 5,6 ms).
  Não medido: celular, tablet e TV de verdade.
