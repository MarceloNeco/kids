# Ficha: Meu Pequeno Amiguinho 3D

App: kids (Bolinho de Chuva) · Unidade: `meu-amiguinho-3d/` · Pendência: #116 · Origem: dono, 24/Dez/2026
("os personagens estão mal feitos e simples demais"; viu a amostra: "Pode seguir com o 3D, começa pelos 6 do guia e depois já emenda todo resto")
Estado: pronta na 0.1.0 (24/Dez/2026); falta o dono testar no tablet.

## 1. Para que serve
A mesma oficina de pelúcia, com os bichinhos feitos em 3D e pelo de verdade, iguais aos de loja. Jogo novo ao lado do atual, que continua no ar.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Jogo novo ao lado do atual; o atual não muda para quem joga | 🟢 | dono, 19/Nov/2026 e 24/Dez/2026 |
| RN-2 | A coleção é a mesma dos dois jogos: nada se perde e nada é copiado | 🟢 | combinado com o dono, 24/Dez/2026 |
| RN-3 | Ordem: urso, cachorro, unicórnio, panda, ovelha e leão com o guarda-roupa do guia; depois os outros 20 e todas as peças | 🟢 | dono, 24/Dez/2026 |
| RN-4 | Só aparece para escolher o que já está pronto em 3D (na 0.1.0: os 26 bichinhos, as 68 roupas, as 21 partes de baixo e os 144 acessórios) | 🟡 | decisão técnica |
| RN-5 | Encher engorda só o corpo; o rosto não muda de forma | 🟢 | dono, 24/Dez/2026 |
| RN-6 | As fotos de referência são guia de estilo: nenhum personagem, logo ou marca copiado, nenhuma foto no repositório | 🟢 | regra da casa |
| RN-7 | Nada de 3D na hora de brincar: peças prontas em imagem, pintadas com a cor escolhida (tablet fraco) | 🟢 | peso medido da amostra |
| RN-8 | Sem crédito nem serviço pago: o estúdio roda aqui (`ferramentas/amiguinho-3d/`) | 🟢 | dono |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | Dado qualquer bichinho pronto, sem roupa e com cada roupa, parte de baixo e acessório pronto, então ele é uma peça só, no chão, inteiro na imagem e no eixo | `teste/buddies.test.js` |
| CA-2 | Dado qualquer bichinho, quando a fofura vai de 0 a 120, então vale o CA-1, os olhos mantêm a proporção e o corpo nunca emagrece ao encher | idem |
| CA-3 | Dado cada bichinho, quando a cor do pelo muda, então as cores da imagem mudam para a cor escolhida, e focinho, olhos e nariz continuam visíveis | idem |
| CA-4 | Dada uma coleção com bichinho de espécie ou roupa ainda não pronta, quando o jogo novo guarda outro, então o antigo continua guardado igual | `teste/screens.test.js` |
| CA-4b | Dado qualquer bichinho, então ele nasce em pé e não há escolha de 4 patas; quem foi feito de 4 patas continua assim na coleção | idem |
| CA-4c | Dado um bichinho feito e vestido no 3D (também o braquiossauro, que no atual só tem 4 patas), quando ele é aberto e salvo no jogo atual, então nada muda no que estava guardado | idem |
| CA-5 | Dado o começo, quando a criança passa pelas 7 etapas e toca em Pronto, então o amiguinho entra na coleção e a certidão sai em imagem com ele dentro | idem |
| CA-6 | Dado o jogo guardado no aparelho, quando não há internet, então ele abre com os bichinhos | idem |
| CA-7 | Dados os arquivos, então a página é a gerada, as peças batem com o mapa e a versão é a mesma nos três lugares | `teste/files.test.js` |
| CA-8 | Dado um aparelho 6 vezes mais lento, quando o amiguinho se mexe, então mantém pelo menos 25 quadros por segundo | medido na sessão; no tablet do dono: sem teste |

## 4. Como funciona
O estúdio modela cada peça em 3D (Three.js do `motor-pixel`) e grava uma imagem em tons de cinza, com uma máscara. O corpo é um só para todos, então cada roupa é feita uma vez.
No jogo, `tint.js` pinta a peça com a cor escolhida e `art3d.js` monta o amiguinho nas mesmas telas do jogo atual (`../meu-amiguinho/`).

### Medidas (24/Dez/2026, computador 6 vezes mais lento, tela 1024 × 600)
| Momento | Jogo atual | 3D |
|---|---|---|
| Bichinho aparece na oficina | 1,0 s | 1,1 s |
| Trocar a cor do pelo | 0,2 s | 0,7 a 1,1 s |
| Vestir | 0,6 s | 1,2 s |
| Encher (quadros por segundo) | 61 | 60 |
| Primeira tela da oficina com todas as miniaturas | 1,1 s | 3,5 s |
| Coleção com 12 bichinhos vestidos, a primeira vez | 2,2 s | 8 a 10 s, um de cada vez |
| Peças baixadas uma vez | não tem | 2,8 MB |

O bichinho é pintado antes das miniaturas, e miniatura fora da tela não é pintada. Não medido no tablet do dono.

## 5. Fora do escopo desta entrega
Corpo de 4 patas: neste jogo todos ficam em pé, como no guia do dono. Quem foi guardado de 4 patas continua assim no jogo atual.

## 6. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.1.0 | Primeira ficha e jogo inteiro: 26 bichinhos, todas as roupas, partes de baixo e acessórios | Dono |
