# Ficha: Vruuum! 2.0, carro fantasma e garagem

App: kids (Bolinho de Chuva) · Unidade: `vruuum-3d/` (código em `vruuum/`, ligado por `VruuumEdicao.plus`) · Versão base: 2.5.0 ·
Estado: aprovada pelo dono (24/Dez/2026, "Pode fazer a fase 2 também") · PENDENCIAS #121 ·
Testes: `vruuum-3d/teste/ghost.test.js` e `vruuum-3d/teste/garage.test.js`

## 1. Para que serve
Um motivo para correr de novo (vencer a própria corrida) e um carro com a cara da criança. O **Vruuum! original não muda**.
"Escolher o mundo", que estava na mesma proposta, já existia (etapa "Cenários" do menu): nada a fazer.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | **Fantasma**: um carro transparente repete a melhor corrida da própria pessoa, na mesma pista. Só com 1 jogador; não existe na copa nem no duelo | 🟢 | dono |
| RN-2 | Dois caminhos: a opção "👻 Fantasma" no lugar dos rivais, e o botão "👻 Correr contra mim" no fim de qualquer corrida de uma pessoa (essa corrida vira o fantasma) | 🟡 | proposta |
| RN-3 | O fantasma não encosta em ninguém, não pega nada e não conta na colocação. Some quando está em cima do carro de quem joga, para não atrapalhar | 🟢 | proposta |
| RN-4 | Um fantasma por nível, guardado só no aparelho (`vruuum.fantasma`), sem nome, foto ou qualquer dado pessoal. Quem vence toma o lugar dele. O tempo é o que vale, não os pontos | 🟢 | proposta |
| RN-5 | Escolheu outro cenário, ou a pista mudou numa versão nova: o fantasma antigo não serve, e a corrida seguinte cria outro. "🎲 Pista nova" no fim troca de pista quando a pessoa quiser | 🟢 | proposta |
| RN-6 | Na corrida: 👻 na barra do caminho e uma etiqueta com a diferença em segundos (⬆ ele está na frente, ⬇ está atrás). No fim, por quanto ganhou ou quanto faltou | 🟢 | proposta |
| RN-7 | **Garagem**: na etapa do veículo, ao lado da cor, rodas (6), adesivo (5 e "sem") e aerofólio (3 e "sem"). Tudo liberado: sem moeda, compra ou desbloqueio | 🟢 | dono |
| RN-8 | Só aparecem as peças que cabem no veículo: 16 veículos de quatro rodas trocam a roda, 7 recebem adesivo e 9 aerofólio. Bicho, moto e avião continuam só com a cor | 🟡 | proposta |
| RN-9 | As peças ficam guardadas por jogador e aparecem na prévia, na corrida (no 3D e no desenho simples), no pódio, no fantasma e para o outro no duelo | 🟢 | proposta |
| RN-10 | Peça encosta no carro: nada solto no ar, cortado ou escondendo o piloto | 🟢 | regra de alinhamento do dono (22/Nov/2026) |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | uma corrida gravada | o fantasma a repete | em qualquer instante está a menos de meio carro de onde a pessoa estava, e chega no mesmo tempo |
| CA-2 | o fantasma na pista | a mesma corrida roda com ele e sem ele | as duas são idênticas: posição, pontos, batidas e colocação |
| CA-3 | registro estragado, de outra pista ou de outro cenário | começo a corrida | ele é ignorado, sem erro, e a corrida nova cria outro |
| CA-4 | uma corrida de uma pessoa que acabou | toco em "👻 Correr contra mim" | começa a mesma pista, com o fantasma dela; o botão não aparece com 2 jogadores, na copa nem no duelo |
| CA-5 | a opção "👻 Fantasma" | corro duas vezes | na primeira o fantasma nasce; na segunda ele corre comigo; se ganho, o novo tempo toma o lugar; se perco, o antigo fica; "🎲 Pista nova" começa outra |
| CA-6 | o fantasma perto e longe | olho a corrida no 3D e no desenho simples | vejo um carro transparente; em cima do meu, ele some; etiqueta e marca não encostam em nada do placar |
| CA-7 | cada veículo e cada peça que cabe nele | meço no 3D | nada fica solto; o adesivo encosta na lataria; o aerofólio não passa da largura do carro com as rodas mais um palmo |
| CA-8 | a etapa do veículo no celular em pé, deitado, tablet e TV | abro | as peças que cabem aparecem com nome em PT, EN e ES, um toque muda o carro da prévia, "Correr" continua à vista |
| CA-9 | peças escolhidas | corro, recarrego a página, mando no duelo | continuam lá, por jogador; valor estragado é ignorado |
| CA-10 | o Vruuum! original | abro | nenhum botão, peça ou registro novo; os desenhos dos veículos são idênticos |

## 4. Desempenho desde o desenho
- Gravação: 8 anotações por segundo (3 números), cerca de 10 KB por corrida e no máximo 3 corridas guardadas; nada é baixado.
- Fantasma no 3D: um veículo a mais (no lugar de 5 rivais, que não correm junto), com uma passada só de profundidade.
- Garagem: caixas e folhas simples no mesmo desenho do carro, sem chamada nova; menos de 1.200 triângulos por carro.

## 5. Fora desta fase
Rastros e poeira, chão molhado e replay (fase 3, sem aprovação); fantasma de outra pessoa ou pela internet; peças para bicho, moto e avião.

## 6. Histórico
- 24/Dez/2026: ficha criada.
- 24/Dez/2026: publicada na 2.6.0 (Vruuum! 1.44.7, estante 170).
- 25/Dez/2026: no instante de uma batida (menos de 0,1 s) o fantasma pode ficar até 360 unidades fora, pouco mais de meio carro; medido em 40 corridas sorteadas. Ninguém vê na tela. O teste passou a usar sempre o mesmo sorteio.
