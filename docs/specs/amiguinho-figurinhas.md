# Meu Pequeno Amiguinho: a figurinha do acessório não corta a cabeça

Item: PENDENCIAS #165 · Jogos: `meu-amiguinho/` e `meu-amiguinho-3d/` (a figurinha é feita no `meu-amiguinho/app.js`, que os dois usam)

## 1. Para que serve
Na etapa "Me enfeita!", cada acessório aparece numa figurinha: o bichinho com a peça, de perto, para a criança ver o que
está escolhendo (dono, 22/Nov/2026). O dono e a filha viram no celular, no jogo 3D, em 01/Jan/2027: "a bolsas e mochilas tá
cortando a cabeça. Tá muito ruim isso, né? Tem que melhorar". A figurinha das bolsas mostrava a preguiça cortada logo
abaixo dos olhos. Medido nos dois jogos: o mesmo corte aparecia em laços (meia cara), colares e tiaras.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Uma figurinha em que aparece o rosto do bichinho mostra a cabeça inteira, com as orelhas e o que estiver na cabeça | 🟢 | dono, 01/Jan/2027 |
| RN-2 | O rosto é o miolo do oval da cabeça do desenho (55% para cada lado do meio), na altura em que o bichinho está (patins e skate levantam) | 🟡 | medido nas folhas de figurinhas; número no código (`FACE`) e no teste |
| RN-3 | A cabeça inteira é a caixa da cabeça desenhada (o grupo da cabeça do desenho), com uma folga em volta: nada do bichinho encosta na borda de cima | 🟢 | dono, 01/Jan/2027 |
| RN-4 | Figurinha sem rosto fica como era: sapatos mostram os pés, pulseiras a patinha (o zoom na peça continua: dono, 22/Nov/2026) | 🟢 | dono, 22/Nov/2026 |
| RN-5 | Peça que fica escondida atrás do corpo continua aparecendo sozinha, como na vitrine | 🟢 | dono, 22/Nov/2026 |
| RN-6 | A peça continua inteira na figurinha: o quadro só cresce, nunca encolhe nem sai de cima da peça | 🟢 | consequência de RN-1 e RN-4 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Não pode | Teste |
|---|---|---|---|---|---|
| CA-1 | 7 bichinhos (preguiça, elefante, coelha, girafa, urso, robô, gato), nos dois jogos | todas as figurinhas de todas as abas são feitas | toda figurinha em que o rosto aparece tem a cabeça inteira dentro do quadro | cabeça cortada (antes: 477 figurinhas no 3D) | `meu-amiguinho-3d/teste/thumbs.test.js` |
| CA-2 | figurinhas de colares da preguiça, da coelha e do elefante | fotografadas | a linha de cima da figurinha está vazia (a caixa medida no CA-1 é a cabeça pintada de verdade) | pelo encostado ou cortado na borda de cima | `thumbs` |
| CA-3 | sapatos e pulseiras da preguiça | feitas | o quadro de cada uma é o mesmo de antes desta mudança (anotado no teste) | figurinha de pé ou de patinha que mudou | `thumbs` |
| CA-4 | o urso | todas as abas | as peças mostradas sozinhas continuam (5 ou mais) | mochila que voltou a ser "só o ursinho de frente" | `thumbs` |
| CA-5 | qualquer figurinha | feita | a peça aparece inteira | peça cortada | sem teste automático: o quadro só cresce (RN-6); olhado nas folhas de figurinhas de preguiça, elefante e coelha nos dois jogos |

## 4. Telas e fluxo
Nenhuma tela nova. Etapa 5 ("Me enfeita!"), nas 13 abas: onde a figurinha mostrava meia cabeça, mostra a cabeça inteira
com a peça. Bichinho de cabeça larga (elefante) aparece quase inteiro, e a peça fica menor na figurinha.

## 5. Fora desta versão
- Figurinha que não mostra o rosto pode cortar um fio do queixo na borda de cima (pulseiras, pochete).
- Colar do elefante no jogo 3D aparece sozinho (já era assim: a tromba e as orelhas cobrem).

## 6. Segurança e LGPD
Nada muda: sem dado pessoal, sem chave, nada guardado.

## 7. Diretrizes da plataforma que valem aqui
Personagem montado de partes tem teste de alinhamento (os de `meu-amiguinho/teste/alinhamento.test.js` não mudam).
Textos: nenhum novo.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 01/Jan/2027 | 0.3.9 e 3D 0.1.6 | Ficha criada; a figurinha que mostra o rosto mostra a cabeça inteira | Dono (01/Jan/2027) |
