# Ficha · Mão na Massa: mapa e lugares em 3D, leve, com um palco só

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.12.8 · **Entrega:** 0.13.0
- **Estado:** aprovada pelo dono (23/Dez/2026)
- **Arquivos:** `cozinha/stage3d.js`, `characters3d.js`, `places3d.js`, `lugares.js` (novos); `cidade3d.js`, `cozinha3d.js`, `lavar3d.js`, `app.js`, `estilo.css`
- **Origem:** pedido do dono: "Tem melhorias tanto de arquitetura quanto desempenho e questões de jogabilidade, porque está muito ruim. Pode usar 3D […], melhorar a jogabilidade, o mapa, deixar em 3D, por favor."
- **Pendência:** `cozinha/PENDENCIAS.md` (0.13.0)

## 1. Para que serve

Antes, só o mapa era 3D, e era pesado (963 desenhos por quadro). Ao entrar num lugar, a criança caía numa tela chapada, com
metade vazia e texto comprido. Agora a criança anda pela cidade com a câmera atrás dela e continua em 3D dentro de cada lugar.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | O jogo usa **um palco 3D só** (uma tela WebGL) para cidade, lugares, lavar as mãos e cozinha. | 🟢 |
| R2 | A regra de cada lugar (maduro, quanto falta, troco, pescaria) mora só em `lugares.js`. O 3D é a aparência: lê o estado dos botões e os coloca em cima dos objetos. Nada de regra repetida no 3D. | 🟢 |
| R3 | Sem 3D no aparelho, ou se o aparelho apagar o 3D e não devolver, o jogo continua com os lugares desenhados. | 🟢 |
| R4 | Tudo o que não se mexe é juntado numa peça só, a sombra dele é calculada uma vez, e a nitidez baixa sozinha se o aparelho não acompanhar. | 🟢 |
| R5 | No mapa a câmera segue o cozinheirinho. 🗺️ mostra a cidade inteira e volta; dedo arrasta, dois dedos aproximam, ⟳ gira. Tocar na rua faz andar até lá. | 🟡 |
| R6 | O próximo lugar da missão (Fácil e Médio) nunca some: fora da tela, o nome dele fica na beirada, e tocar nele leva até lá. | 🟢 |
| R7 | Moedas na rua: no Médio e no Difícil valem 1 moeda cada (6 por receita); no Fácil são estrelinhas, só enfeite. Pega quem passa por cima. | 🟡 |
| R8 | Dentro do lugar, a cena ocupa a tela entre o alto e a cesta. A instrução comprida vira uma mãozinha 👆 no objeto certo (Fácil e Médio, depois de um tempo parado). | 🟢 |
| R9 | Pegar vários seguidos (menos de 2,6 s entre um e outro) mostra "x2!", "x3!". Só festa, não muda a receita. | 🟡 |
| R10 | Mercadinho: um corredor com os 5 setores. A criança passa de setor pelos botões do alto ou arrastando. | 🟡 |
| R11 | Nome das plantas aparece só no idioma escolhido. | 🟢 |
| R12 | "Reduzir movimento": sem voo de câmera nem balanço; a cidade abre inteira. | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| A1 | Na cidade, no máximo 120 desenhos por quadro (eram 963) | `teste/lugares3d.test.js` |
| A2 | Passando por cidade → lugar → cidade → lavar as mãos → cozinha, só uma tela WebGL é criada | `teste/lugares3d.test.js` |
| A3 | Os 9 lugares abrem em 3D, sem erro, com os botões de pegar dentro da cena, e dá para pegar de verdade em cada um | `teste/lugares3d.test.js` |
| A4 | Personagens montados por partes: uma peça só, no chão, nada cortado, no eixo | `teste/personagens3d.test.js` |
| A5 | O nome do próximo lugar fica à vista com a câmera perto; 🗺️ mostra os 10 lugares | `teste/cidade3d.test.js` |
| A6 | Tocar na rua faz andar; passar na moeda soma 1 e ela não volta | `teste/cidade3d.test.js` |
| A7 | Aparelho apagou o 3D dentro de um lugar e não devolveu: o lugar reabre desenhado e dá para pegar | `teste/lugares3d.test.js` |
| A8 | Tudo o que funcionava sem 3D continua | testes que já existiam |
| A9 | Fluidez no tablet Fire de verdade | sem teste (só com o aparelho na mão) |

## 4. Telas e fluxo

Mapa (câmera atrás) → lugar em 3D → volta sozinho ao mapa quando pegou tudo dali → casa → lavar as mãos → cozinha.

## 5. Dados

Nada novo guardado no aparelho. As moedas da rua valem só para a receita em andamento (memória).

## 6. Segurança e LGPD

Sem rede nova, sem chave, sem dado pessoal. Three.js só do motor-pixel, no mesmo endereço.

## 7. Diretrizes

Três níveis, PT/EN/ES, sem internet, reduzir movimento, um só Three.js no aparelho, teste de alinhamento de personagem.

## 8. Lacunas

- Os passos da receita na cozinha (cortar, bater, despejar) continuam desenhados; só a cozinha em volta e a pia são 3D.
- As peças são feitas por código. Modelos prontos em 3D dependem de o gerador de imagens estar ligado e ter crédito.

## 9. Histórico

| Data | Mudança |
|---|---|
| 23/Dez/2026 | Criada e entregue com a 0.13.0 |
