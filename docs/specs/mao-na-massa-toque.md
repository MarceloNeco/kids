# Ficha · Mão na Massa: tocar nas coisas, resposta ao toque e ajuda na hora certa

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.16.0 · **Entrega:** 0.17.0 (2ª das 3 aprovadas em 24/Dez/2026)
- **Estado:** aprovada pelo dono (24/Dez/2026: "Pode fazer as três entregas")
- **Arquivos:** `cozinha/cozinha3d.js`, `places3d.js`, `characters3d.js`, `passos.js`, `app.js`, `estilo.css`
- **Pendência:** `PENDENCIAS.md` #110; `cozinha/PENDENCIAS.md` #39

## 1. Para que serve

A criança mexe no próprio lugar, e não só nos botões; cada toque tem resposta; e a mãozinha ajuda quem travou, sem atrapalhar quem já sabe.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | Na escolha do utensílio, dá para tocar na própria cozinha: pia, máquinas (liquidificador, batedeira, espremedor), bancada do meio, fogão, forno, geladeira e mesa. A prateleira continua valendo. | 🟢 |
| R2 | Tocou no lugar certo: se só um utensílio da prateleira é dali, ou no Fácil, ele já é o escolhido, e o cozinheiro anda até lá. | 🟢 |
| R3 | Tocou no lugar certo, mas há mais de um utensílio dali: o cozinheiro anda até lá e a prateleira destaca só os daquele lugar. A criança escolhe. | 🟡 |
| R4 | Tocou no lugar errado: o jogo diz o que é aquilo e que não é deste passo. Explorar não tira estrela, mas conta para a ajuda aparecer. | 🟡 |
| R5 | Quando o utensílio certo brilha na prateleira, um alfinete pula em cima do lugar dele na cozinha. | 🟢 |
| R6 | Ingrediente que chega: a cesta balança. No celular, uma vibração curtinha (desliga junto com os sons ou com as animações). | 🟢 |
| R7 | Pegou tudo o que faltava num lugar: o cozinheiro pula de braços para cima, quem atende acena e caem confetes. | 🟢 |
| R8 | A mãozinha só aparece com a criança parada (Fácil 4 s, Médio 7 s) ou logo depois de um erro. Some no toque e volta se ela parar de novo. No Difícil não aparece. | 🟢 |
| R9 | Com movimento reduzido: sem pulo, confete nem vibração. | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| A1 | Em 4 tamanhos de tela, os 7 lugares da cozinha estão inteiros na cena, o toque no meio de cada um acerta aquele lugar, cada um tem pelo menos 40 px, e todo utensílio pertence a um lugar | `teste/touch.test.js` |
| A2 | Fácil: tocar na pia começa o passo de lavar as mãos | `teste/touch.test.js` |
| A3 | Médio: tocar no lugar errado avisa e não conta erro nas estrelas; tocar na bancada destaca só os utensílios dela e o certo abre o passo | `teste/touch.test.js` |
| A4 | Pegar um ingrediente balança a cesta; pegar o último de um lugar faz a festa | `teste/touch.test.js` |
| A5 | A mãozinha não está na tela no começo, aparece com a criança parada, some no toque e aparece logo depois de um erro | `teste/touch.test.js` |
| A6 | Fluidez no tablet Fire de verdade | sem teste (só com o aparelho na mão) |

## 4. Dados, segurança e LGPD

Nada novo guardado, nada sai do aparelho. Nenhum áudio novo.

## 5. Histórico

| Data | Mudança |
|---|---|
| 24/Dez/2026 | Criada; entregue na 0.17.0 |
