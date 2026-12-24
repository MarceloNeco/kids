# Ficha · Mão na Massa: os passos da receita em 3D

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.13.0 · **Entrega:** 0.14.0
- **Estado:** aprovada pelo dono (23/Dez/2026: "Pode fazer", em resposta a "posso fazer os passos da receita em 3D: cortar, bater, despejar e forno?")
- **Arquivos:** `cozinha/passos.js` (novo: a regra), `cozinha/steps3d.js`, `cozinha/vessels3d.js` e `cozinha/food3d.js` (novos: a aparência); `app.js`, `estilo.css`
- **Pendência:** `PENDENCIAS.md` #102; `cozinha/PENDENCIAS.md` #36

## 1. Para que serve

Na 0.13.0 a cidade, os lugares, a pia e a cozinha em volta ficaram em 3D, mas na hora de cozinhar a criança voltava para um
desenho chapado. Agora ela corta, bate, mexe, despeja, assa e serve em 3D, com o cozinheirinho do outro lado da bancada.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | A regra de cada passo (quantos cortes, quanto segurar, o que é do passo, quando acaba) mora só em `passos.js`. O 3D não decide nada: recebe avisos ("cortou 2 de 3", "caiu a farinha") e mostra. | 🟢 |
| R2 | Usa o palco 3D único do jogo (`stage3d.js`): nenhuma tela WebGL a mais. | 🟢 |
| R3 | Sem 3D no aparelho, ou se o aparelho apagar o 3D no meio de um passo, o passo continua desenhado como antes. | 🟢 |
| R4 | Os 14 tipos de passo ficam em 3D: lavar (mãos e alimentos), cortar, pôr, mexer, bater, ligar, desligar, despejar, virar, assar, gelar, esperar, modelar com as mãos e servir. | 🟢 |
| R5 | Cortar mostra o alimento inteiro virando fatias, com a parte de dentro à vista. | 🟢 |
| R6 | O que a criança pôs num recipiente continua lá nos passos seguintes, com a cor da mistura; depois de mexer ou bater uma massa, os pedaços somem nela. Na salada os pedaços ficam. | 🟢 |
| R7 | Despejar: o jorro sai do bico e cai dentro do recipiente. Nunca para fora. | 🟢 (queixa antiga do dono) |
| R8 | A cena inteira é a área de toque; durante o passo a lista e a bandeja de utensílios saem para a cena ficar grande. O botão do passo fica embaixo, nunca coberto pelo 🎵. | 🟡 |
| R9 | Fácil e Médio: uma mãozinha mostra o gesto (tocar, deslizar, girar) e some quando a criança começa. | 🟡 |
| R10 | "Reduzir movimento": sem voo, tremor nem respingo; o resultado aparece direto. | 🟢 |
| R11 | Sons: os mesmos de antes. Nada de áudio novo (é do SonarONE). | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| A1 | Dado um aparelho com 3D, quando a criança faz as 15 receitas, então todo passo abre em 3D, sem erro, e a receita termina | `teste/passos3d-receitas.test.js` |
| A2 | Em todos os passos: uma tela WebGL só e no máximo 90 desenhos por quadro | `teste/passos3d-receitas.test.js` |
| A3 | Dado o passo de cortar, quando corta uma vez, então o alimento tem uma fatia solta a mais, e no fim todas | `teste/passos3d.test.js` |
| A4 | Dado o passo de despejar, quando o líquido cai, então o ponto onde ele cai está dentro da boca do recipiente, para todas as combinações de recipientes das receitas | `teste/passos3d.test.js` |
| A5 | Dado que pôs os ingredientes na tigela, quando abre o passo de mexer, então eles estão na tigela; depois de mexida a massa, os pedaços somem; na salada ficam | `teste/passos3d.test.js` |
| A6 | Em pé (390×844), deitado (844×390) e tablet (1280×800): a cena ocupa pelo menos 40% da altura (55% em pé), e o botão do passo está inteiro na tela e recebe o toque | `teste/passos3d.test.js` |
| A7 | Dado que o aparelho apagou o 3D no meio de um passo, então o passo volta desenhado e dá para terminar | `teste/passos3d.test.js` |
| A8 | Sem 3D tudo continua como antes | testes que já existiam |
| A9 | Dado um celular baixo (360×640), quando abre o passo de lavar as mãos, então nada tapa a pia (defeito antigo achado nesta entrega) | `teste/passos3d.test.js` |
| A10 | Fluidez no tablet Fire de verdade | sem teste (só com o aparelho na mão) |

## 4. Telas e fluxo

Escolher o utensílio (cozinha em 3D) → o cozinheirinho anda → o passo em 3D, tela cheia → próximo utensílio → servir → fim.

## 5. Dados, segurança e LGPD

Nada novo guardado. Sem rede, chave ou dado pessoal novo. Three.js só do motor-pixel.

## 6. Lacunas

- Os alimentos são feitos por código (formas simples). Modelos prontos dependem do gerador de imagens, que não está ligado.
- ~~A tela final (família comendo) continua desenhada~~: feita em 3D na 0.15.0 (ficha `mao-na-massa-mesa-3d.md`).

## 7. Histórico

| Data | Mudança |
|---|---|
| 23/Dez/2026 | Criada; entregue na 0.14.0; A9 (pia tapada em celular baixo) acrescentado |
