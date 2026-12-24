# Ficha · Mão na Massa: conforto (música, mapa, cozinha grande e continuar)

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.15.0 · **Entrega:** 0.16.0 (1ª das 3 aprovadas em 24/Dez/2026)
- **Estado:** aprovada pelo dono (24/Dez/2026: "Pode fazer as três entregas")
- **Arquivos:** `cozinha/save.js` (novo: guardar e retomar a partida), `cidade3d.js`, `cozinha3d.js`, `app.js`, `index.html`, `estilo.css`
- **Pendência:** `PENDENCIAS.md` #106; `cozinha/PENDENCIAS.md` #38

## 1. Para que serve

Tirar o que atrapalha em toda partida: a música em cima dos botões, o mapa que mostra gramado e esconde o destino, a cozinha
pequena no meio da tela e a receita perdida quando a criança fecha o jogo.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | A música já começa recolhida na bolinha 🎵. Um toque abre os botões dela por 5 segundos. No celular, aberta, ela mostra só os botões, sem o nome da canção (os créditos continuam no rodapé do menu). | 🟢 |
| R2 | A bolinha não cobre nenhum botão nem ingrediente. | 🟢 |
| R3 | No mapa, com o próximo lugar conhecido (Fácil e Médio), a câmera mostra juntos a criança e o lugar aonde ela vai, e se aproxima enquanto ela anda. No Difícil, que não diz o próximo lugar, a câmera segue a criança. | 🟢 |
| R4 | O dedo continua mandando: arrastar e aproximar soltam a câmera até a próxima caminhada. | 🟢 |
| R5 | Na escolha do utensílio, a cozinha em 3D ocupa todo o espaço entre o texto do passo e a prateleira de utensílios. A pergunta fica inteira por cima da cena. | 🟢 |
| R6 | Um passo por vez: no lugar da lista, uma fileira de pontinhos mostra quantos passos já foram e quantos faltam. | 🟢 |
| R7 | O cozinheiro nunca atravessa a bancada do meio nem fica dentro da mesa. | 🟢 |
| R8 | A partida é guardada sozinha neste aparelho: receita, nível, família, cesta, moedas, favores e passos prontos. O menu mostra "▶ Continuar" com o nome da receita. | 🟢 |
| R9 | Continuar volta para a vila ou para o passo em que a criança estava (o passo começa de novo). O sol do Difícil não anda com o jogo fechado. | 🟢 |
| R10 | Terminar a receita apaga a partida guardada. Começar outra receita substitui a anterior. Só existe uma partida guardada. | 🟡 |
| R11 | Partida guardada estragada ou de uma receita que não existe mais: o botão não aparece, sem erro. | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| A1 | Em 390×844, 360×640 e 844×390, assim que cada tela abre, a música é a bolinha e não toca no ▶ Cozinhar, no ▶ Continuar, no 🧺 Vamos buscar! nem nos ingredientes da cesta | `teste/comfort.test.js` |
| A2 | Em 4 tamanhos de tela, saindo de qualquer lugar da vila, a criança e o próximo lugar estão dentro da cidade na tela | `teste/comfort.test.js` |
| A3 | No começo do jogo, o gramado vazio em volta da vila ocupa no máximo 35% da cidade na tela | `teste/comfort.test.js` |
| A4 | Na escolha do utensílio, a cena enche o palco e pelo menos 40% da altura da tela; a pergunta e os utensílios aparecem inteiros; a lista não aparece; os pontinhos são tantos quantos os passos | `teste/comfort.test.js` |
| A5 | O caminho entre as estações da cozinha não passa por dentro da bancada nem da mesa | `teste/comfort.test.js` |
| A6 | Fechar na vila e reabrir: ▶ Continuar volta com a mesma cesta. Fechar na cozinha: volta no mesmo passo, com o que já estava na tigela. Terminou: o botão some | `teste/comfort.test.js` |
| A7 | Guardar e retomar sem tela: tudo volta igual; dado estragado é recusado; o relógio do sol fica parado | `teste/save.test.js` |
| A8 | Fluidez no tablet Fire de verdade | sem teste (só com o aparelho na mão) |

## 4. Dados, segurança e LGPD

Uma chave nova no aparelho, `bolinho:cozinha:partida`, só com o estado do jogo. Nenhum nome, foto ou dado de pessoa. Nada sai do aparelho.

## 5. Histórico

| Data | Mudança |
|---|---|
| 24/Dez/2026 | Criada; entregue na 0.16.0 |
