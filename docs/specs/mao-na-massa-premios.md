# Ficha · Mão na Massa: pedidos da família, prêmios, álbum e cidade viva

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.17.0 · **Entrega:** 0.18.0 (3ª das 3 aprovadas em 24/Dez/2026)
- **Estado:** aprovada pelo dono (24/Dez/2026: "Pode fazer as três entregas")
- **Arquivos:** novos `cozinha/rewards.js` (regras, sem tela), `album.js` (fotos no aparelho) e `wardrobe3d.js` (prévia em 3D); mudam `app.js`, `index.html`, `estilo.css`, `characters3d.js`, `cidade3d.js`, `cozinha3d.js`, `steps3d.js`, `lavar3d.js`
- **Pendência:** `PENDENCIAS.md` #110; `cozinha/PENDENCIAS.md` #40

## 1. Para que serve

Dar motivo para jogar de novo: alguém da família pede um prato, as estrelas viram roupas e enfeites que aparecem no jogo, e cada prato feito fica guardado num álbum.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | No menu, alguém da família pede uma receita ("A vovó quer gelatina com frutas hoje!"). Tocar abre a ficha da receita com essa pessoa já chamada para comer. O bebê não faz pedido. | 🟢 |
| R2 | O pedido prefere uma receita que a criança ainda não fez, nunca repete a receita do pedido anterior e só muda quando é atendido. | 🟡 |
| R3 | Atender = terminar a receita pedida com quem pediu à mesa. Vale 1 estrela a mais (❤️). Não atender não tira nada. | 🟢 |
| R4 | Total de estrelas = a melhor nota de cada receita em cada nível + as estrelas dos pedidos. O que a criança já ganhou antes desta versão conta. O total nunca diminui. | 🟢 |
| R5 | Prêmios em 4 grupos: avental, chapéu, carro e casa. O primeiro de cada grupo já vem aberto; os outros abrem com o total de estrelas. Nada se compra e nada se perde. | 🟢 |
| R6 | O que a criança escolheu aparece em todo o jogo: roupa no cozinheiro (cidade, lugares, cozinha, passos, pia, mesa), carro na rua e enfeite na casa. | 🟢 |
| R7 | De um lugar para o outro, o cozinheiro vai no próprio carro; tocando na rua, também. Parado, ele fica em pé ao lado do carro. | 🟡 |
| R8 | Abriu prêmio novo: a tela final mostra um botão que leva até ele. | 🟢 |
| R9 | Álbum: uma figurinha por receita (15), com a foto do último prato feito, o dia e as estrelas. O que falta aparece apagado e leva à receita. | 🟢 |
| R10 | Cidade viva: gente andando na calçada, passarinhos no céu e a luz que vai ficando de fim de tarde conforme a cesta enche. Tudo parado com movimento reduzido. | 🟢 |
| R11 | Sem 3D no aparelho: os prêmios e o álbum funcionam, sem a prévia. | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| A1 | Total, abertura dos prêmios, escolha só do que está aberto, dado estragado e pedidos (100 seguidos: nunca repete, prefere os não feitos, bebê nunca) | `teste/rewards.test.js` |
| A2 | Toda combinação de avental e chapéu: uma peça só, no chão, nada cortado, cabeça e corpo no eixo | `teste/prizes.test.js` |
| A3 | O pedido aparece no menu, abre a receita com a pessoa chamada e, atendido, dá a estrela e muda | `teste/prizes.test.js` |
| A4 | Prêmio aberto dá para vestir e continua depois de fechar o jogo; fechado diz quantas estrelas faltam | `teste/prizes.test.js` |
| A5 | Terminou uma receita: a foto aparece no álbum e continua lá depois de recarregar | `teste/prizes.test.js` |
| A6 | Menu, prêmios e álbum cabem em 4 tamanhos de tela, sem botão coberto pela bolinha da música | `teste/prizes.test.js` |
| A7 | Cidade: no carro ao andar, gente e passarinhos se mexem, a luz muda com a cesta cheia, até 120 desenhos por quadro | `teste/prizes.test.js` |
| A8 | Fluidez no tablet Fire de verdade | sem teste (só com o aparelho na mão) |

## 4. Dados, segurança e LGPD

Tudo fica só no aparelho: escolhas e pedido em `localStorage` (`bolinho:cozinha:premios`), fotos do álbum em IndexedDB (`bolinho-cozinha`, no máximo 15 imagens pequenas). As fotos são desenhos do jogo, nunca da câmera. Nada é enviado. Nenhum áudio novo.

## 5. Histórico

| Data | Mudança |
|---|---|
| 24/Dez/2026 | Criada; entregue na 0.18.0 |
