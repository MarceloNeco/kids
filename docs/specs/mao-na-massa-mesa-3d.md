# Ficha · Mão na Massa: a família comendo, em 3D

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.14.0 · **Entrega:** 0.15.0
- **Estado:** aprovada pelo dono (23/Dez/2026: "Pode", em resposta a "posso fazer a tela final, com a família comendo, também em 3D?")
- **Arquivos:** `cozinha/family3d.js` (novo: as pessoas), `cozinha/dinner3d.js` (novo: a mesa); `app.js`, `cenas.js` (a foto), `estilo.css`
- **Pendência:** `PENDENCIAS.md` #104; `cozinha/PENDENCIAS.md` #37

## 1. Para que serve

Era a última tela desenhada do jogo. Depois de cozinhar em 3D, a criança senta à mesa com quem ela chamou, todos comem o prato
que ela fez e ela serve mais para quem pede. A foto guardada passa a ser a da família à mesa.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | À mesa ficam exatamente as pessoas escolhidas na ficha da receita (1 a 6), cada uma com a sua cara: mamãe, papai, vovó, vovô, irmão, irmã e bebê (no cadeirão). A criança come sempre. | 🟢 |
| R2 | O prato feito fica no meio da mesa, e cada pessoa tem a sua porção (sucos e vitamina: um copo na mão). | 🟢 |
| R3 | O garfo sai do prato e chega à boca; a porção diminui a cada garfada. | 🟢 |
| R4 | Quem acaba levanta a mão e pede mais. A criança toca na pessoa e sai uma porção do prato do meio até ela. Não vale ponto, não tem erro, não tem limite. | 🟡 |
| R5 | Tocar em quem ainda está comendo também serve: a porção volta a ficar cheia. | 🟡 |
| R6 | O nome aparece embaixo de cada pessoa, sem um nome tapar o outro nem o rosto. | 🟢 |
| R7 | A cena não empurra os botões: "Guardar a foto", "Fazer de novo" e "Outra receita" continuam à vista sem rolar. | 🟢 |
| R8 | "Guardar a foto": com 3D, todos levantam os braços e a foto é a mesa da família; sem 3D, a foto continua a de antes. A foto só sai do aparelho se a pessoa compartilhar. | 🟢 |
| R9 | Usa o palco 3D único do jogo. Sem 3D, ou se o aparelho apagar o 3D, a tela desenhada de antes aparece. | 🟢 |
| R10 | "Reduzir movimento": todos parados, sorrindo, com o prato cheio. | 🟢 |
| R11 | Sons: os mesmos de antes. Nada de áudio novo (é do SonarONE). | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| A1 | De 1 a 6 pessoas, em pé (390×844 e 360×640), deitado (844×390) e tablet (1280×800): cada rosto está inteiro na cena, nenhum tapa o outro, os nomes não se encavalam e os 3 botões estão na tela e recebem o toque | `teste/mesa3d.test.js` |
| A2 | Quando a pessoa come, então a ponta do garfo chega à boca (a menos de um dedo) e a porção diminui | `teste/mesa3d.test.js` |
| A3 | Quando acaba, então pede mais; quando a criança toca nela, então a porção volta cheia | `teste/mesa3d.test.js` |
| A4 | As 15 receitas aparecem à mesa sem erro, com uma tela WebGL só e no máximo 90 desenhos por quadro | `teste/mesa3d.test.js` |
| A5 | "Guardar a foto" gera um PNG 1080×1350 com a mesa 3D | `teste/mesa3d.test.js` |
| A6 | O aparelho apagou o 3D: a tela volta desenhada, com a família | `teste/mesa3d.test.js` |
| A7 | As pessoas novas são uma peça só, no chão, sem corte, cabeça e corpo no eixo | `teste/personagens3d.test.js` |
| A8 | Sem 3D tudo continua como antes | testes que já existiam |
| A9 | Fluidez no tablet Fire de verdade | sem teste (só com o aparelho na mão) |

## 4. Dados, segurança e LGPD

Nada novo guardado. Sem rede, chave ou dado pessoal novo. As pessoas são bonecos feitos por código, sem foto nem nome de ninguém.

## 5. Lacunas

- O tom de pele e o cabelo da família são fixos; escolher a aparência de cada um fica para uma próxima ficha, se o dono quiser.

## 6. Histórico

| Data | Mudança |
|---|---|
| 23/Dez/2026 | Criada; entregue na 0.15.0 |
