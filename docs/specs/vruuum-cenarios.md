# Ficha: Vruuum!, cenários em 3D que não pesam

App: kids (Bolinho de Chuva) · Unidade: `vruuum/scenery.js`, `vruuum/desenho.js` · Versão base: Vruuum! 1.42.0 · Estado: entregue na 1.43.0 (23/Dez/2026)
Pendência: raiz #101 · Teste: `vruuum/teste/scenery.test.js` · Estúdio: `ferramentas/cenario-vruuum/`

## 1. Para que serve
Dono, 23/Dez/2026: os cenários estão "muito quadradão", "fliperama dos anos 70"; dá para melhorar "desde que não deixe o jogo
pesado em celular: tem que continuar fluido, rápido"; "dá para usar um parallax, vetor, 3D". Os cenários passam a ser modelos 3D
de verdade, com luz e sombra, **fotografados antes** num estúdio dentro do repositório. O celular só copia as fotos: não calcula 3D.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Cada um dos 11 mundos tem fundo em 3 camadas (longe, meio, perto) que andam em velocidades diferentes na curva | 🟢 | dono ("parallax") |
| RN-2 | Enfeites, fundo e boca do túnel são modelos 3D fotografados, com versão de dia e versão de noite (luzes acesas) | 🟢 | dono ("3D") |
| RN-3 | O chão tem textura (grama, areia, neve, lava…), sem as listras largas; o asfalto não tem risco atravessado | 🟢 | dono ("quadradão") |
| RN-4 | A grade de linhas no chão à noite fica só na Cidade Neon; os outros mundos ganham noite de luar | 🟢 | dono ("fliperama") |
| RN-5 | O jogo não fica mais pesado: nenhum mundo gasta mais comandos de desenho por quadro que o limite da seção 4 | 🟢 | dono |
| RN-6 | A pista é a mesma: posição de curvas, enfeites e itens não muda (o duelo depende disso) | 🟢 | regra do duelo |
| RN-7 | Só as imagens do mundo atual e do próximo ficam na memória; a do mundo que passou é solta | 🟢 | desempenho |
| RN-8 | Se uma imagem não chegou, o desenho antigo aparece no lugar, sem erro | 🟢 | robustez |
| RN-9 | O jogo mede a própria fluidez: abaixo de 26 quadros por segundo por uns 2 segundos, tira os detalhes caros (1º: textura do paredão e do túnel e miudezas; 2º: textura do chão e do asfalto). Aparelho em economia de bateria (30 por segundo) não perde nada | 🟢 | dono ("fluido, rápido") |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | os 11 mundos | confiro os arquivos | as imagens existem, estão na lista do `sw.js` e somam no máximo 5 MB |
| CA-2 | a corrida de dia num mundo já carregado | olho o chão perto | tem textura (o desenho antigo é liso) e o asfalto não tem linhas atravessadas |
| CA-3 | uma curva | a corrida anda | a camada de perto anda mais que a do meio, e a do meio mais que a de longe |
| CA-4 | as 3 camadas | a imagem se repete de lado | não aparece emenda |
| CA-5 | cada mundo, dia e noite | conto os comandos de desenho por quadro | ficam dentro do limite da seção 4 |
| CA-6 | a mesma semente | monto a pista | o resultado é idêntico ao da 1.42.0 |
| CA-7 | uma corrida com 4 mundos | passo de um para o outro | no máximo 2 mundos ficam na memória |
| CA-8 | imagens que não chegam | a corrida é desenhada | aparece o desenho antigo, sem erro |
| CA-9 | a noite | olho o chão | a grade aparece na Cidade Neon e não aparece na Floresta |
| CA-10 | um aparelho lento (45 ms por quadro) | passam 2 segundos | o desenho fica mais simples, em até 2 degraus; com 33 ms por quadro, nada muda |

## 4. Desempenho desde o desenho
Medido na 1.42.0 (1266×585, comandos por quadro): dia 650, noite 1.260; mundos com paredão 1.380 e 1.980. **Limite novo:** dia 800,
noite 1.260; com paredão 1.380 e 1.980. Peso para baixar: até 5 MB, guardado uma vez no aparelho. Memória: até 2 mundos por vez.

## 5. Fora desta versão
Jogo inteiro em 3D ao vivo (é o Vruuum! 2.0, pendências #62 e #68, que vai usar os mesmos modelos). Boneco e veículos não mudam.

## 6. Dados, segurança e LGPD
Não aplicável: só desenho, nenhum dado. Os modelos são feitos por código nosso; nenhuma imagem de terceiros.

## Histórico
- 23/Dez/2026: ficha criada a partir do pedido do dono.
- 23/Dez/2026: RN-9 e CA-10 (proteção para aparelho lento), depois de medir. Medido na 1.43.0 (comandos por quadro): dia 720 a 780, noite 1.175 a 1.240; paredões 890 e 1.340. Entregue na v1.43.0.
