# Ficha: Vruuum!, o celular vira o volante da TV

App: kids (Bolinho de Chuva) · Unidade: `vruuum/app.js` (parte "celular que vira controle"), `vruuum/duelo.js` · Versão base: Vruuum! 1.43.0 ·
Estado: entregue na 1.44.0; pedida pelo dono (17/Nov/2026, raiz #59; "pode fazer todas as fases", 23/Dez/2026) · Teste: `vruuum/teste/wheel.test.js`

## 1. Para que serve
Dono, 17/Nov/2026: "nos jogos que vão para a TV, o celular mostra **só a interface de controle** (inclinar o celular ou botões) e o jogo
aparece **na TV**". Desde a 1.27.0 o celular já é controle por botões e código digitado. Agora ele vira **volante**: inclinou, virou.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Inclinar o celular vira o carro na TV, aos poucos (pouca inclinação = pouca curva); o volante desenhado no celular gira junto | 🟢 | dono (#59) |
| RN-2 | Um toquinho do celular para cima pula; o botão PULAR continua | 🟢 | igual a jogar no próprio celular |
| RN-3 | Dá para trocar entre 🚗 Volante e 🎮 Botões; se o aparelho não sente inclinação, os botões aparecem sozinhos | 🟢 | dono ("inclinar **ou** botões") |
| RN-4 | A TV mostra um QR code: apontou a câmera, abriu o jogo já como volante, sem digitar. O código de 6 letras continua | 🟡 | proposta (criança não digita) |
| RN-5 | De Bruxinha, o celular ganha o botão ⚡ RAIO (hoje só dá para soltar raio na tela) | 🟡 | proposta (faltava na TV) |
| RN-6 | O celular que é controle não toca música: o som é da TV | 🟡 | proposta (tocava nos dois) |
| RN-7 | Funciona na TV LG de 2021 do dono (navegador Chromium 79): biblioteca das salas em escrita antiga e botões com espaço | 🟢 | #95, só no Vruuum!; as peças comuns não mudam |
| RN-8 | Celular e TV em versões diferentes continuam se entendendo: campo novo é opcional | 🟢 | retrocompatibilidade |
| RN-9 | Enquanto é volante, a tela do celular não gira sozinha ao inclinar, e fica acesa | 🟢 | dono (reclamação da v0.8, pendência #18 do jogo) |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | a TV com 📺 aberto | leio o QR | ele leva ao jogo com `?controle=` e o código mostrado |
| CA-2 | o celular aberto pelo QR | toco no botão da entrada | vira volante e a TV mostra "Jogador 1 ✓" |
| CA-3 | a corrida na TV | inclino o celular um pouco, muito, e volto | o carro recebe curva pequena, cheia e zero; o volante gira igual |
| CA-4 | a corrida na TV | dou um toquinho para cima, ou toco em PULAR | o carro pula |
| CA-5 | um aparelho sem sensor | conecto | aparecem os botões com aviso, e eles viram o carro; a troca Volante/Botões funciona |
| CA-6 | quem corre de Bruxinha | começa a corrida | o ⚡ aparece no celular e solta o raio; com outro veículo, não aparece |
| CA-7 | celular em pé e deitado | abro o controle | tudo cabe sem rolar |
| CA-8 | um navegador antigo | abre a sala | carrega `libs/supabase-es2019.js`; o navegador novo continua com a de sempre |
| CA-9 | mensagens antigas (sem os campos novos) e erradas | chegam | as antigas valem, as erradas são recusadas |
| CA-10 | o celular vira volante | ele abre | pede tela cheia e trava a posição da tela; ao parar, solta |

## 4. Desempenho desde o desenho
O celular manda só quando algo muda, no máximo 20 vezes por segundo, e um sinal de vida a cada 0,4 s (antes: 10 por segundo o tempo todo).
A TV alisa a curva em cerca de 0,1 s. O desenho do QR (`libs/qrcode.js`) só carrega quando o 📺 abre.

## 5. Fora desta versão
Outros jogos de TV (Rabiscolândia, #59); consertar a peça comum das salas para todos os jogos (#95, decisão do dono).

## 6. Dados, segurança e LGPD
Nenhum dado novo: só direção, pulo, raio e começar, pelo canal que já existia, com cada mensagem conferida.

## Histórico
- 23/Dez/2026: ficha criada; entregue na 1.44.0. Medido no Chromium 79 (o mesmo da TV LG de 2021): o jogo abre, a biblioteca das salas
  carrega e o QR aparece. Não testado: a TV e o celular de verdade.
